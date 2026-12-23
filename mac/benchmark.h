#pragma once
#import "separation.h"
// Explicit read-only resource names. The scheme never accepts an arbitrary file path.
@interface RifflineBenchmark : NSObject <WKURLSchemeHandler>
@property(nonatomic,strong) NSHashTable *working;
@end
@implementation RifflineBenchmark
- (instancetype)init {
    if ((self=[super init])) _working=[NSHashTable hashTableWithOptions:NSPointerFunctionsObjectPointerPersonality];
    return self;
}
- (void)webView:(WKWebView *)view startURLSchemeTask:(id<WKURLSchemeTask>)task {
    NSURL *address=task.request.URL;
    NSString *requestName=address.lastPathComponent;
    NSArray *pieces=[requestName componentsSeparatedByString:@"-clip-"];
    BOOL clip=pieces.count==2 && [pieces.lastObject rangeOfString:@"^[0-9]{1,7}$" options:NSRegularExpressionSearch].location!=NSNotFound;
    NSString *name=clip?pieces.firstObject:requestName;
    NSInteger previewMs=clip?[pieces.lastObject integerValue]:-1;
    BOOL crowd=[@[@"cheer",@"applause",@"boo",@"rock",@"rap",@"metal",@"pop",@"blues",@"alt",@"rave",@"kop",@"lantern",@"punk",@"disco",@"rodeo"] containsObject:name];
    BOOL builtin=crowd||[@[@"benchmark",@"focus-lead",@"focus-bass",@"focus-rhythm"] containsObject:name];
    BOOL library=[name rangeOfString:@"^(?:g[1-4]|w[1-3]|elwan|rage|pink|reload|many|xiu|lmf|adc|gaga|brit)-[0-9]{2}(?:-(?:chart|part[012]|lead|rhythm|bass))?$" options:NSRegularExpressionSearch].location!=NSNotFound;
    BOOL chart=library&&[name hasSuffix:@"-chart"];
    BOOL part=library&&[name containsString:@"-part"];
    BOOL pcm=(library&&!chart&&!part)||clip;
    if(clip&&![name isEqualToString:@"benchmark"]&&(!library||[name rangeOfString:@"-[0-9]{2}$" options:NSRegularExpressionSearch].location==NSNotFound))pcm=NO;
    NSURL *file=nil;
    if(library){
        NSString *base=part||chart?[name substringToIndex:name.length-6]:name;
        file=[NSBundle.mainBundle URLForResource:base withExtension:chart?@"json":@"flac" subdirectory:@"Library"];
    }else if(builtin)file=[NSBundle.mainBundle URLForResource:name withExtension:crowd?@"wav":@"flac"];
    if (!file || (clip&&!pcm) || ![address.absoluteString isEqualToString:[@"riffline://bundle/" stringByAppendingString:requestName]] ||
        !view.URL.isFileURL || ![task.request.HTTPMethod isEqualToString:@"GET"]){
        [task didFailWithError:[NSError errorWithDomain:NSURLErrorDomain code:NSURLErrorFileDoesNotExist userInfo:nil]];return;
    }
    [_working addObject:task];
    dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0),^{
      @autoreleasepool {
        NSData *data=nil;
        @try {
           data=clip?RifflineRange(file,previewMs):part?RifflinePart(file,[[name substringFromIndex:name.length-1] integerValue]):pcm?RifflineMaster(file):[NSData dataWithContentsOfURL:file options:NSDataReadingMappedIfSafe error:nil];
        }@catch(NSException *exc){ data=nil; }
        dispatch_async(dispatch_get_main_queue(),^{
           if(![self.working containsObject:task])return;
           [self.working removeObject:task];
           if(!data.length){
             [task didFailWithError:[NSError errorWithDomain:NSURLErrorDomain code:NSURLErrorCannotDecodeContentData userInfo:nil]];return;
           }
           NSDictionary *headers=@{@"Access-Control-Allow-Origin":@"*",@"Content-Type":chart?@"application/json":part||crowd||pcm?@"audio/wav":@"audio/flac",
             @"Content-Length":[NSString stringWithFormat:@"%lu",data.length],@"Cache-Control":@"no-store"};
           NSHTTPURLResponse *response=[[NSHTTPURLResponse alloc]initWithURL:address statusCode:200 HTTPVersion:@"HTTP/1.1" headerFields:headers];
           [task didReceiveResponse:response];[task didReceiveData:data];[task didFinish];
        });
      }
    });
}
- (void)webView:(WKWebView *)view stopURLSchemeTask:(id<WKURLSchemeTask>)task {
   [_working removeObject:task];
}
@end
