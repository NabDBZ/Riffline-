#pragma once
#include "kramer.h"
#include <time.h>

/* The worker only reads USB. All input and UI state below is owned by the main queue. */
static int usbStatus = KramerAbsent;
static NSArray *rawAxes;
static UInt16 rawMask, ignoredMask, sentMask;

static void sendKramerMask(UInt16 mask, uint64_t readMs) {
    if (sentMask == mask || !loaded) return;
    sentMask = mask;
    // Date.now() is evaluated inside WebKit, so queueing and IPC are both counted.
    NSString *script = [NSString stringWithFormat:
        @"window.kramer?.(%u, Math.max(0,Math.min(1000,Date.now()-%llu)))",
        (unsigned)mask, (unsigned long long)readMs];
    [web evaluateJavaScript:script completionHandler:nil];
}
static void releaseKramer(void) {
    ignoredMask = rawMask;
    sendKramerMask(0, clock_gettime_nsec_np(CLOCK_REALTIME) / 1000000);
}
static void restoreKramer(void) {
    if (!canPlay() || usbStatus!=KramerActive) return;
    // Snapshot instead of synthesizing presses on app/window activation.
    // Javascript ignores the pick and Start until they physically rise.
    sentMask = rawMask;
    ignoredMask = 0;
    emitJS(@"syncKramer", @[@(rawMask)]);
    if (rawAxes) emitJS(@"kramerAxes", @[rawAxes]);
}
static void changeUSBState(int state) {
    if (state == usbStatus) return;
    usbStatus = state;
    switch (state) {
        case KramerActive: devices[@"Kramer"] = @"Kramer Guitar · USB actif"; break;
        case KramerWaiting: devices[@"Kramer"] = @"Kramer · en attente de données"; break;
        case KramerUnavailable: devices[@"Kramer"] = @"Kramer · USB indisponible"; break;
        default: [devices removeObjectForKey:@"Kramer"];
    }
    refresh();
    if (state != KramerActive) {
        releaseKramer();
        rawMask = ignoredMask = 0; rawAxes = nil;
    }
}
static void connectedKramer(int state) {
    dispatch_async(dispatch_get_main_queue(), ^{ changeUSBState(state); });
}
static void receiveKramer(UInt16 mask,const UInt8 *data) {
    uint64_t timestamp = clock_gettime_nsec_np(CLOCK_REALTIME) / 1000000;
    // Copy the packed report before returning to ReadPipe.
    typedef struct { int32_t a[6]; } Axes;
    Axes sample = {0};
    const BOOL hasAxes = data!=NULL;
    if (data) {
        sample.a[0]=257*data[4]; sample.a[1]=257*data[5];
        for (int i=0;i<4;i++) sample.a[i+2]=(int16_t)(data[6+2*i] | (data[7+2*i]<<8));
    }
    dispatch_async(dispatch_get_main_queue(), ^{
        changeUSBState(KramerActive);
        if (hasAxes) rawAxes = @[@(sample.a[0]),@(sample.a[1]),@(sample.a[2]),@(sample.a[3]),@(sample.a[4]),@(sample.a[5])];
        rawMask = mask;
        if (!canPlay()) {
            releaseKramer();
            return;
        }
        ignoredMask &= mask;
        sendKramerMask(mask & ~ignoredMask, timestamp);
        if (hasAxes) emitJS(@"kramerAxes", @[rawAxes]);
    });
}
static int kramerSecondMask = -1;
static void notifySecond(int status) {
    if (status == KramerWaiting) return;
    dispatch_async(dispatch_get_main_queue(), ^{
        if (kramerSecondMask == -1) return;
        kramerSecondMask = -1;
        [devices removeObjectForKey:@"Kramer2"];
        emitJS(@"kramerSecond", @[@0,@0]);
        refresh();
    });
}
static void readSecond(UInt16 mask, const UInt8 *axes) {
    uint64_t ms = clock_gettime_nsec_np(CLOCK_REALTIME) / 1000000;
    dispatch_async(dispatch_get_main_queue(), ^{
        if (kramerSecondMask == mask) return;
        if (kramerSecondMask == -1) {
            devices[@"Kramer2"] = @"J2 · Kramer USB actif";
            refresh();
        }
        kramerSecondMask = mask;
        if (!canPlay()) return;
        NSString *js = [NSString stringWithFormat:
            @"window.kramerSecond?.(%u, Date.now()-%llu)",(unsigned)mask,(unsigned long long)ms];
        [web evaluateJavaScript:js completionHandler:nil];
    });
}
static void listenKramer(void) {
    dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INTERACTIVE, 0), ^{
        for (;;) {
            @autoreleasepool { notifySecond(readKramer(1, notifySecond, readSecond)); }
            usleep(850000);
        }
    });
    dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INTERACTIVE, 0), ^{
        for (;;) {
            @autoreleasepool {
                int result = readKramer(0, connectedKramer, receiveKramer);
                connectedKramer(result);
            }
            usleep(650000);
        }
    });
}
