#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>
#include "benchmark.h"
#include "crates.h"
#import <IOKit/hid/IOHIDManager.h>

static WKWebView *web;
static NSWindow *win;
static IOHIDManagerRef manager;
static NSMutableDictionary *devices;
static NSMutableDictionary<NSNumber *, NSMutableDictionary<NSString *, NSNumber *> *> *states;
static NSCountedSet<NSString *> *pressed;
static BOOL loaded;

static BOOL canPlay(void) { return loaded && win.isKeyWindow && NSApp.isActive; }
static void emitJS(NSString *method, NSArray *args) {
    if (!loaded) return;
    NSData *data = [NSJSONSerialization dataWithJSONObject:args options:0 error:nil];
    if (!data) return;
    NSString *payload = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
    NSString *script = [NSString stringWithFormat:@"window.%@?.(...%@)", method, payload];
    [web evaluateJavaScript:script completionHandler:nil];
}
static void refresh(void) {
    NSArray *names = [devices.allValues sortedArrayUsingSelector:@selector(compare:)];
    emitJS(@"device", @[[names componentsJoinedByString:@" · "]]);
}
#include "bridge.h"

static void releaseHID(NSString *key) {
    if (![pressed containsObject:key]) return;
    [pressed removeObject:key];
    if (![pressed containsObject:key]) emitJS(@"button", @[key, @NO]);
}
static void releaseInputs(void) {
    emitJS(@"suspendGame", @[]);
    releaseKramer();
    for (NSString *key in pressed.allObjects) emitJS(@"button", @[key, @NO]);
    [pressed removeAllObjects];
    for (NSMutableDictionary *state in states.allValues) [state removeAllObjects];
}
static void added(void *c, IOReturn result, void *sender, IOHIDDeviceRef dev) {
    NSNumber *identifier = @((uintptr_t)dev);
    devices[identifier] = (__bridge NSString *)IOHIDDeviceGetProperty(dev, CFSTR("Product")) ?: @"Manette HID";
    states[identifier] = [NSMutableDictionary new];
    refresh();
}
static void removed(void *c, IOReturn result, void *sender, IOHIDDeviceRef dev) {
    NSNumber *identifier = @((uintptr_t)dev);
    NSDictionary *state = states[identifier];
    for (NSString *key in state) {
        if ([state[key] intValue]) releaseHID([key stringByAppendingFormat:@".%@", state[key]]);
    }
    [states removeObjectForKey:identifier];
    [devices removeObjectForKey:identifier];
    refresh();
}
static void input(void *c, IOReturn result, void *sender, IOHIDValueRef v) {
    if (result || !canPlay()) return;
    IOHIDElementRef element = IOHIDValueGetElement(v);
    NSMutableDictionary *state = states[@((uintptr_t)IOHIDElementGetDevice(element))];
    if (!state) return;
    int p = IOHIDElementGetUsagePage(element), u = IOHIDElementGetUsage(element);
    long x = IOHIDValueGetIntegerValue(v);
    long lo = IOHIDElementGetLogicalMin(element), hi = IOHIDElementGetLogicalMax(element);
    NSString *key = [NSString stringWithFormat:@"%d.%d", p, u];
    int old = [state[key] intValue], next = 0;
    if (p == 9 || (p == 1 && u >= 144 && u <= 147)) next = x != 0;
    else if (p == 1 && u == 57) {
        if (x >= lo && x <= hi && x - lo < 8) next = 1 + (int)(x - lo);
    } else if (p == 1 && u >= 48 && u <= 53 && hi > lo) {
        double a = ((double)x - lo) / ((double)hi - lo);
        if (a < (old == 1 ? .25 : .15)) next = 1;
        else if (a > (old == 2 ? .75 : .85)) next = 2;
    } else return;
    if (old == next) return;
    state[key] = @(next);
    if (old) releaseHID([key stringByAppendingFormat:@".%d", old]);
    if (next) {
        NSString *button = [key stringByAppendingFormat:@".%d", next];
        [pressed addObject:button];
        if ([pressed countForObject:button] == 1) emitJS(@"button", @[button, @YES]);
    }
}
static void listenHID(void) {
    manager = IOHIDManagerCreate(NULL, 0);
    if (!manager) return;
    NSMutableArray *matches = [NSMutableArray new];
    for (NSNumber *usage in @[@4, @5, @8])
        [matches addObject:@{@"DeviceUsagePage": @1, @"DeviceUsage": usage}];
    IOHIDManagerSetDeviceMatchingMultiple(manager, (__bridge CFArrayRef)matches);
    IOHIDManagerRegisterDeviceMatchingCallback(manager, added, NULL);
    IOHIDManagerRegisterDeviceRemovalCallback(manager, removed, NULL);
    IOHIDManagerRegisterInputValueCallback(manager, input, NULL);
    IOHIDManagerScheduleWithRunLoop(manager, CFRunLoopGetMain(), kCFRunLoopCommonModes);
    IOHIDManagerOpen(manager, 0);
}

@interface Delegate : NSObject <NSApplicationDelegate, NSWindowDelegate,
                                WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandler>
@end
@implementation Delegate
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)app { return YES; }
- (void)windowDidBecomeKey:(NSNotification *)note { restoreKramer(); }
- (void)applicationDidBecomeActive:(NSNotification *)note { restoreKramer(); }
- (void)windowDidResignKey:(NSNotification *)note { releaseInputs(); }
- (void)applicationDidResignActive:(NSNotification *)note { releaseInputs(); }
- (void)webView:(WKWebView *)view didStartProvisionalNavigation:(WKNavigation *)nav {
    releaseInputs();
    loaded = NO;
}
- (void)webView:(WKWebView *)view didFinishNavigation:(WKNavigation *)nav {
    loaded = YES;
    refresh();
    [win makeFirstResponder:web];
    static BOOL firstVisit = YES;
    if (firstVisit && [NSProcessInfo.processInfo.arguments containsObject:@"--home52"]) {
        [view evaluateJavaScript:@"[page,active[focus]?.dataset.fs,!!document.querySelector('.fsPort'),document.querySelector('.fsRail .fsCard')?.textContent,document.querySelectorAll('.fsRail .fsCard').length,document.querySelectorAll('.fsTab').length,songs().length].join(' / ')" completionHandler:^(id result, NSError *error) {
            NSLog(@"Riffline • Accueil %@ • %@ • %@",result ?: error.localizedDescription, devices[@"Kramer"] ?: @"Kramer absente au lancement", devices[@"Kramer2"] ?: @"J2 clavier");
        }];
    }
    else if (firstVisit && [NSProcessInfo.processInfo.arguments containsObject:@"--hall48"]) {
        [view evaluateJavaScript:@"Hall.open()" completionHandler:^(id result, NSError *error) {
            if (error) { NSLog(@"Riffline • Régie indisponible %@", error.localizedDescription); return; }
            dispatch_after(dispatch_time(DISPATCH_TIME_NOW, NSEC_PER_SEC), dispatch_get_main_queue(), ^{
                [view evaluateJavaScript:@"[page,songs().length,Hall.halls.length,!!document.querySelector('.sample47'),!!Auditorium.atlas(),Stage.stageGL()].join(' / ')"
                    completionHandler:^(id info, NSError *err) {
                        NSLog(@"Riffline • Régie %@ • %@", info ?: err.localizedDescription, devices[@"Kramer"] ?: @"Kramer absente");
                    }];
            });
        }];
    }
    else if (firstVisit && [NSProcessInfo.processInfo.arguments containsObject:@"--cartouche"]) {
        [view evaluateJavaScript:@"mode='retro';lobby();[page,mode,Cart.ids.length,songs().length,!!document.getElementById('cvFans')].join(' / ')" completionHandler:^(id info, NSError *error) {
            NSLog(@"Riffline • Cartouche %@ • %@", info ?: error.localizedDescription, devices[@"Kramer"] ?: @"Kramer…");
        }];
    }
    else if (firstVisit && ([NSProcessInfo.processInfo.arguments containsObject:@"--cart-styles"] ||
                            [NSProcessInfo.processInfo.arguments containsObject:@"--locker"])) {
        NSString *entry = [NSProcessInfo.processInfo.arguments containsObject:@"--locker"] ?
            @"Locker.open();" : @"Shop.cartridge(()=>home('retro'));Shop.inspect(Shop.closet.get('c'+Cart.ids[0]));";
        NSString *details = @"[page,songs().length,document.querySelector('.buySide41 h2')?.textContent,document.querySelectorAll('[data-variant]').length,!!document.querySelector('.lockerGrid')].join(' / ')";
        [view evaluateJavaScript:[entry stringByAppendingString:details] completionHandler:^(id info, NSError *error) {
            NSLog(@"Riffline • Styles %@", info ?: error.localizedDescription);
        }];
    }
    else if (firstVisit && [NSProcessInfo.processInfo.arguments containsObject:@"--cart-shop"]) {
        [view evaluateJavaScript:@"Shop.cartridge(()=>home('retro'));[page,Cart.ids.length].join(' / ')" completionHandler:^(id info, NSError *error) {
            NSLog(@"Riffline • Cartouche %@ • %@", info ?: error.localizedDescription, devices[@"Kramer"] ?: @"Kramer…");
        }];
    }
    else if (firstVisit && [NSProcessInfo.processInfo.arguments containsObject:@"--billie"]) {
        [view evaluateJavaScript:@"Shop.open();Shop.inspect(Shop.closet.get('c46'));[page,document.querySelector('[data-model41]')?.dataset.model41,!!document.querySelector('canvas.sculpt41')].join(' / ')" completionHandler:^(id info, NSError *error) {
            NSLog(@"Riffline • Boutique %@ • %@", info ?: error.localizedDescription, devices[@"Kramer"] ?: @"Kramer…");
        }];
    }
    else if (firstVisit && [NSProcessInfo.processInfo.arguments containsObject:@"--duel"]) {
        [view evaluateJavaScript:@"Arena.setup('duel',0,true,9);[page,document.querySelector('.beast svg')?.dataset.foe].join(' / ')" completionHandler:^(id info, NSError *error) {
            NSLog(@"Riffline • Duel %@ • %@", info ?: error.localizedDescription, devices[@"Kramer"] ?: @"Kramer…");
        }];
    }
    else if (firstVisit && [NSProcessInfo.processInfo.arguments containsObject:@"--pogo"])
    {
        [view evaluateJavaScript:@"window.Locker?.pogo()" completionHandler:^(id result, NSError *error) {
            if (error) NSLog(@"Riffline • Aperçu indisponible : %@", error.localizedDescription);
            else dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 2*NSEC_PER_SEC), dispatch_get_main_queue(), ^{
                [view evaluateJavaScript:@"[page,document.querySelector('[data-model41]')?.dataset.model41,!!document.querySelector('[data-model41] canvas.sculpt41')].join(' / ')"
                    completionHandler:^(id info, NSError *err) {
                        NSLog(@"Riffline • Aperçu %@ • %@", info ?: @"", devices[@"Kramer"] ?: @"Pas de Kramer USB");
                    }];
            });
        }];
    }
    firstVisit = NO;
    restoreKramer();
}
- (void)webViewWebContentProcessDidTerminate:(WKWebView *)view {
    loaded = NO;
    sentMask = 0;
    [view reload];
}
- (void)userContentController:(WKUserContentController *)controller
      didReceiveScriptMessage:(WKScriptMessage *)message {
    if ([message.name isEqual:@"fullscreen"] && message.frameInfo.isMainFrame &&
        message.frameInfo.request.URL.isFileURL) [win toggleFullScreen:nil];
}
- (void)webView:(WKWebView *)view runOpenPanelWithParameters:(WKOpenPanelParameters *)params
 initiatedByFrame:(WKFrameInfo *)frame completionHandler:(void (^)(NSArray<NSURL *> *))done {
    NSOpenPanel *panel = NSOpenPanel.openPanel;
    panel.allowsMultipleSelection = params.allowsMultipleSelection;
    panel.canChooseDirectories = NO;
    panel.canChooseFiles = YES;
    panel.prompt = @"Importer";
    [panel beginSheetModalForWindow:win completionHandler:^(NSModalResponse response) {
        done(response == NSModalResponseOK ? panel.URLs : nil);
    }];
}
- (void)applicationDidFinishLaunching:(NSNotification *)notification {
    devices = [NSMutableDictionary new];
    states = [NSMutableDictionary new];
    pressed = [NSCountedSet new];

    NSMenu *menu = [NSMenu new];
    NSMenu *app = [[NSMenu alloc] initWithTitle:@"Riffline"];
    [menu addItemWithTitle:@"Riffline" action:nil keyEquivalent:@""].submenu = app;
    [app addItemWithTitle:@"Masquer Riffline" action:@selector(hide:) keyEquivalent:@"h"];
    [app addItem:NSMenuItem.separatorItem];
    [app addItemWithTitle:@"Quitter Riffline" action:@selector(terminate:) keyEquivalent:@"q"];
    NSMenu *view = [[NSMenu alloc] initWithTitle:@"Présentation"];
    [menu addItemWithTitle:@"Présentation" action:nil keyEquivalent:@""].submenu = view;
    NSMenuItem *full = [view addItemWithTitle:@"Plein écran" action:@selector(toggleFullScreen:) keyEquivalent:@"f"];
    full.keyEquivalentModifierMask = NSEventModifierFlagCommand | NSEventModifierFlagControl;
    [view addItemWithTitle:@"Réduire" action:@selector(performMiniaturize:) keyEquivalent:@"m"];
    [view addItemWithTitle:@"Fermer" action:@selector(performClose:) keyEquivalent:@"w"];
    NSApp.mainMenu = menu;

    NSRect available = NSScreen.mainScreen.visibleFrame;
    NSRect frame = NSMakeRect(0, 0, MIN(1280, NSWidth(available) - 48),
                                    MIN(800, NSHeight(available) - 64));
    NSUInteger style = NSWindowStyleMaskTitled | NSWindowStyleMaskClosable |
                       NSWindowStyleMaskMiniaturizable | NSWindowStyleMaskResizable;
    win = [[NSWindow alloc] initWithContentRect:frame styleMask:style backing:NSBackingStoreBuffered defer:NO];
    win.delegate = self;
    win.title = @"Riffline 5.2.0  ·  Double Trouble";
    win.contentMinSize = NSMakeSize(MIN(960, NSWidth(frame)), MIN(620, NSHeight(frame)));
    win.appearance = [NSAppearance appearanceNamed:NSAppearanceNameDarkAqua];
    win.collectionBehavior = NSWindowCollectionBehaviorFullScreenPrimary;
    win.backgroundColor = [NSColor colorWithSRGBRed:0.035 green:0.031 blue:0.05 alpha:1];

    WKWebViewConfiguration *cfg = [WKWebViewConfiguration new];
    RifflineCrates *library=[RifflineCrates new];
    [cfg setURLSchemeHandler:library forURLScheme:@"riffline"];
    [cfg.userContentController addScriptMessageHandlerWithReply:library contentWorld:WKContentWorld.pageWorld name:@"crates"];
    cfg.mediaTypesRequiringUserActionForPlayback = WKAudiovisualMediaTypeNone;
    cfg.websiteDataStore = WKWebsiteDataStore.defaultDataStore;
    [cfg.userContentController addScriptMessageHandler:self name:@"fullscreen"];
    web = [[WKWebView alloc] initWithFrame:win.contentView.bounds configuration:cfg];
    web.UIDelegate = self;
    web.navigationDelegate = self;
    web.underPageBackgroundColor = win.backgroundColor;
    win.contentView = web;
    NSURL *url = [NSBundle.mainBundle URLForResource:@"index" withExtension:@"html"];
    [web loadFileURL:url allowingReadAccessToURL:url.URLByDeletingLastPathComponent];

    [win center];
    [win makeKeyAndOrderFront:nil];
    [NSApp activateIgnoringOtherApps:YES];
    listenHID();
    listenKramer();
}
@end

int main(void) {
    @autoreleasepool {
        [NSApplication sharedApplication];
        [NSApp setActivationPolicy:NSApplicationActivationPolicyRegular];
        Delegate *delegate = [Delegate new];
        NSApp.delegate = delegate;
        [NSApp run];
    }
    return 0;
}
