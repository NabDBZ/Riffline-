#pragma once
#import <AVFoundation/AVFoundation.h>
#import <Accelerate/Accelerate.h>

/* Local, sample-aligned role estimate. A shared time/frequency mask preserves
   phase in both channels. Run on a worker queue, only for the selected role.
   The untouched master is the playback clock. */
static NSData *RifflinePart(NSURL *url, NSInteger role) {
    AVAudioFile *src = [[AVAudioFile alloc] initForReading:url error:nil];
    const int rate = (int)src.processingFormat.sampleRate;
    const int channels = (int)src.processingFormat.channelCount;
    const int64_t frames = src.length;
    if (frames<=0 || frames>48000*1300 || channels!=2 || rate<32000 || rate>48000) return nil;
    enum { P=11, N=1<<P, H=N/4, K=N/2, B=65536 };
    AVAudioPCMBuffer *buffer = [[AVAudioPCMBuffer alloc] initWithPCMFormat:src.processingFormat frameCapacity:B];
    if(!buffer || src.processingFormat.commonFormat!=AVAudioPCMFormatFloat32 || src.processingFormat.isInterleaved) return nil;
    FFTSetup setup=vDSP_create_fftsetup(P,kFFTRadix2);
    if(!setup) return nil;
    NSMutableData *wave=[NSMutableData dataWithLength:44+frames*4];
    uint32_t header[]={0x46464952,(uint32_t)(36+4*frames),0x45564157,0x20746d66,16,0x00020001,(uint32_t)rate,(uint32_t)rate*4,0x00100004,0x61746164,(uint32_t)(4*frames)};
    memcpy(wave.mutableBytes,header,44);
    int16_t *out=(int16_t *)((char *)wave.mutableBytes+44);
    float window[N],mask[N],power[K+1],sum[K+2],history[K+1]={0},bass[K+1];
    float input[2][N]={0},overlap[2][N]={0},real[2][N],imag[2][N];
    DSPSplitComplex data[2]={{real[0],imag[0]},{real[1],imag[1]}};
    for(int i=0;i<N;i++)window[i]=.5f-.5f*cosf(2*M_PI*i/N);
    for(int k=0;k<=K;k++){
        float hz=k*(float)rate/N,x=hz/164.f;
        bass[k]=1.f/(1.f+x*x*x*x);
    }
    int available=0,offset=0;
    for(int64_t start=H-N;start<frames;start+=H){
        const int amount=(int)MAX(0,MIN((int64_t)H,frames-start-N+H));
        if(amount && available<amount){
            if(![src readIntoBuffer:buffer error:nil] || (int)buffer.frameLength<amount){
                vDSP_destroy_fftsetup(setup);
                return nil;
            }
            available=buffer.frameLength;offset=0;
        }
        for(int c=0;c<2;c++){
            memmove(input[c],input[c]+H,(N-H)*sizeof(float));
            if(amount)memcpy(input[c]+N-H,buffer.floatChannelData[c]+offset,amount*sizeof(float));
            if(amount<H)memset(input[c]+N-H+amount,0,(H-amount)*sizeof(float));
            vDSP_vmul(input[c],1,window,1,real[c],1,N);
            memset(imag[c],0,N*sizeof(float));
            vDSP_fft_zip(setup,&data[c],1,P,FFT_FORWARD);
        }
        available-=amount;offset+=amount;
        sum[0]=0;
        for(int k=0;k<=K;k++){
            const float a=real[0][k],b=imag[0][k],c=real[1][k],d=imag[1][k];
            power[k]=sqrtf(a*a+b*b+c*c+d*d+1e-13f);
            sum[k+1]=sum[k]+power[k];
        }
        for(int k=0;k<=K;k++){
            const float a=real[0][k],b=imag[0][k],c=real[1][k],d=imag[1][k];
            const float p=power[k],side=fminf(1,((a-c)*(a-c)+(b-d)*(b-d))/(p*p*1.4f));
            const int lo=MAX(0,k-6),hi=MIN(K,k+6)+1;
            float neighbors=(sum[hi]-sum[lo])/(hi-lo);
            float tonal=fminf(1,p/(2.1f*neighbors+.0001f));
            float attack=fmaxf(0,(p-history[k])/(p+.0001f));
            history[k]+=(p-history[k])*(p>history[k]?.27f:.095f);
            float percussion=fminf(1,(.24f+.84f*attack)*(1.23f-.67f*tonal));
            float low=bass[k],pan=.45f+.55f*side;
            float v;
            if(role==0)v=(1-low)*(.12f+.76f*pan+.24f*tonal)*(1-.65f*percussion);
            else if(role==1)v=(.13f+.91f*percussion+.23f*side)*(1-.33f*low);
            else v=low*(.88f+.17f*tonal)*(1-.49f*percussion)*(1-.36f*side);
            mask[k]=fminf(.98f,fmaxf(0,v))/(1.5f*N);
            if(k)mask[N-k]=mask[k];
        }
        for(int c=0;c<2;c++){
            vDSP_vmul(real[c],1,mask,1,real[c],1,N);
            vDSP_vmul(imag[c],1,mask,1,imag[c],1,N);
            vDSP_fft_zip(setup,&data[c],1,P,FFT_INVERSE);
            vDSP_vma(real[c],1,window,1,overlap[c],1,overlap[c],1,N);
            if(start>=0)for(int k=0;k<MIN(H,frames-start);k++)
              out[(start+k)*2+c]=(int16_t)lrintf(fmaxf(-32767,fminf(32767,32767*overlap[c][k])));
            memmove(overlap[c],overlap[c]+H,(N-H)*sizeof(float));
            memset(overlap[c]+N-H,0,H*sizeof(float));
        }
    }
    vDSP_destroy_fftsetup(setup);
    return wave;
}

// WKWebView can ignore a short final FLAC packet. Read the exact advertised
// number of frames with Core Audio, then pass a PCM stream to the game.
static NSData *RifflineRange(NSURL *url, NSInteger previewMs) {
    AVAudioFile *src = [[AVAudioFile alloc] initForReading:url error:nil];
    const int rate = (int)src.processingFormat.sampleRate;
    const int64_t start=previewMs<0?0:(int64_t)llround(previewMs*.001*rate);
    const int64_t frames=previewMs<0?src.length:MIN(src.length-start,17LL*rate);
    if(frames<=0||frames>48000*1300||src.processingFormat.channelCount!=2||
       src.processingFormat.commonFormat!=AVAudioPCMFormatFloat32||src.processingFormat.isInterleaved) return nil;
    if(start>0)src.framePosition=start;
    AVAudioPCMBuffer *block=[[AVAudioPCMBuffer alloc] initWithPCMFormat:src.processingFormat frameCapacity:65536];
    if(!block)return nil;
    NSMutableData *wave=[NSMutableData dataWithLength:44+frames*4];
    uint32_t header[]={0x46464952,(uint32_t)(36+4*frames),0x45564157,0x20746d66,16,0x00020001,(uint32_t)rate,(uint32_t)rate*4,0x00100004,0x61746164,(uint32_t)(4*frames)};
    memcpy(wave.mutableBytes,header,44);
    int16_t *out=(int16_t *)((char *)wave.mutableBytes+44);
    int64_t offset=0;
    while(offset<frames){
        if(![src readIntoBuffer:block frameCount:(AVAudioFrameCount)MIN(65536,frames-offset) error:nil]||!block.frameLength)return nil;
        int n=(int)MIN(frames-offset,block.frameLength);
        for(int c=0;c<2;c++){
           const float *p=block.floatChannelData[c];
           for(int j=0;j<n;j++)
             out[2*(offset+j)+c]=(int16_t)fminf(32767,fmaxf(-32768,32768*p[j]));
        }
        offset+=n;
    }
    return wave;
}

static NSData *RifflineMaster(NSURL *url) {return RifflineRange(url,-1);}
