#pragma once
#import "benchmark.h"
#import <sys/stat.h>
#import <fcntl.h>
#import <unistd.h>

// One URL handler multiplexes the existing built-in library and the user's
// selections. Only IDs leave native code. The page cannot submit a file path.
static BOOL RCPage(NSURL *url) {
    NSURL *entry=[NSBundle.mainBundle URLForResource:@"index" withExtension:@"html"];
    return url.isFileURL && [url.URLByResolvingSymlinksInPath.path isEqual:entry.URLByResolvingSymlinksInPath.path];
}
static BOOL RCID(NSString *key) {
    return [key isKindOfClass:NSString.class] && key.length==42 &&
        [key hasPrefix:@"local-"] && [[NSUUID alloc] initWithUUIDString:[key substringFromIndex:6]]!=nil;
}
static NSString *RCType(NSURL *url) {
    static NSDictionary *types;
    static dispatch_once_t once;
    dispatch_once(&once, ^{
        types=@{@"mp3":@"audio/mpeg",@"mp2":@"audio/mpeg",@"m4a":@"audio/mp4",@"aac":@"audio/aac",
                @"flac":@"audio/flac",@"wav":@"audio/wav",@"wave":@"audio/wav",
                @"aiff":@"audio/aiff",@"aif":@"audio/aiff",@"aifc":@"audio/aiff",
                @"caf":@"audio/x-caf",@"ogg":@"audio/ogg",@"opus":@"audio/ogg"};
    });
    return types[url.pathExtension.lowercaseString];
}
// The id covers the exact selected object, including timestamps. Replacing a
// file under a familiar name requires explicit reselection and fresh analysis.
static NSString *RCStamp(const struct stat *s) {
    // Empty files still need an identity for deduplication in the error list.
    if (!S_ISREG(s->st_mode)) return nil;
    return [NSString stringWithFormat:@"%d:%llu:%lld:%ld.%09ld",s->st_dev,
        (unsigned long long)s->st_ino,s->st_size,s->st_mtimespec.tv_sec,s->st_mtimespec.tv_nsec];
}
static NSString *RCFingerprint(NSURL *url) {
    struct stat s;
    return url.isFileURL && !lstat(url.fileSystemRepresentation,&s) ? RCStamp(&s) : nil;
}
static BOOL RCUnchanged(NSDictionary *entry) {
    NSString *path=entry[@"path"];
    return [path isKindOfClass:NSString.class] &&
        [RCFingerprint([NSURL fileURLWithPath:path]) isEqual:entry[@"stamp"]];
}
static NSDictionary *RCMetadata(NSURL *url) {
    AVAudioFile *audio=[[AVAudioFile alloc] initForReading:url error:nil];
    if (!audio || audio.length<1 || !audio.processingFormat.channelCount) return nil;
    NSMutableDictionary *tags=[@{@"filename":url.lastPathComponent} mutableCopy];
    AVURLAsset *asset=[AVURLAsset URLAssetWithURL:url options:nil];
    for (AVMetadataItem *v in asset.metadata) {
        NSString *key=nil;
        if ([v.commonKey isEqual:AVMetadataCommonKeyTitle]) key=@"title";
        else if ([v.commonKey isEqual:AVMetadataCommonKeyArtist]) key=@"artist";
        else if ([v.commonKey isEqual:AVMetadataCommonKeyAlbumName]) key=@"album";
        else if ([v.identifier isEqual:AVMetadataIdentifierID3MetadataContentType] ||
                 [v.identifier isEqual:AVMetadataIdentifieriTunesMetadataUserGenre] ||
                 [v.identifier isEqual:AVMetadataIdentifierQuickTimeMetadataGenre] ||
                 [[v.key description].lowercaseString isEqual:@"genre"]) key=@"genre";
        if (!key || tags[key]) continue;
        NSString *value=[v.stringValue stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet];
        if (value.length && value.length<1024) tags[key]=value;
    }
    return tags;
}
@interface RifflineCrates : RifflineBenchmark <WKScriptMessageHandlerWithReply>
@property(nonatomic,strong) NSURL *directory;
@property(nonatomic,strong) dispatch_queue_t worker;
@property(nonatomic,strong) NSMutableDictionary *saved,*pending;
@property(nonatomic) BOOL choosing;
- (instancetype)initWithDirectory:(NSURL *)url;
@end

@implementation RifflineCrates
- (instancetype)init {
    NSURL *support=[[NSFileManager defaultManager] URLsForDirectory:NSApplicationSupportDirectory inDomains:NSUserDomainMask].firstObject;
    return [self initWithDirectory:[support URLByAppendingPathComponent:@"Riffline/Crates" isDirectory:YES]];
}
- (instancetype)initWithDirectory:(NSURL *)url {
    if ((self=[super init])) {
        _directory=url;
        _worker=dispatch_queue_create("app.riffline.crates",DISPATCH_QUEUE_SERIAL);
        _pending=[NSMutableDictionary new];
    }
    return self;
}
- (NSURL *)indexURL { return [_directory URLByAppendingPathComponent:@"index-v1.json"]; }
- (NSURL *)chartURL:(NSString *)revision {
    NSUUID *uid=[revision isKindOfClass:NSString.class]?[[NSUUID alloc] initWithUUIDString:revision]:nil;
    return uid?[_directory URLByAppendingPathComponent:[uid.UUIDString stringByAppendingString:@".json"]]:nil;
}
// Everything below, including per-track commits, is serialized on worker.
- (BOOL)loadIndex {
    if (_saved) return YES;
    if (!_directory) return NO;
    NSError *error=nil;
    NSData *raw=[NSData dataWithContentsOfURL:self.indexURL options:0 error:&error];
    if (!raw && [error.domain isEqual:NSCocoaErrorDomain] && error.code==NSFileReadNoSuchFileError) {
        _saved=[NSMutableDictionary new];return YES;
    }
    id index=raw?[NSJSONSerialization JSONObjectWithData:raw options:0 error:nil]:nil;
    if (![index isKindOfClass:NSDictionary.class]) return NO;
    for (NSString *key in index) {
        NSDictionary *entry=index[key];
        if (!RCID(key) || ![entry isKindOfClass:NSDictionary.class] ||
            ![entry[@"summary"] isKindOfClass:NSDictionary.class] ||
            ![entry[@"summary"][@"id"] isEqual:key] || ![self chartURL:entry[@"revision"]] ||
            ![entry[@"stamp"] isKindOfClass:NSString.class] || ![entry[@"path"] isKindOfClass:NSString.class] ||
            ![entry[@"meta"] isKindOfClass:NSDictionary.class]) return NO;
    }
    _saved=[index mutableCopy];return YES;
}
- (BOOL)commit:(NSMutableDictionary *)index {
    NSData *data=[NSJSONSerialization dataWithJSONObject:index options:0 error:nil];
    if (!data || ![NSFileManager.defaultManager createDirectoryAtURL:_directory withIntermediateDirectories:YES attributes:nil error:nil] ||
        ![data writeToURL:self.indexURL options:NSDataWritingAtomic error:nil]) return NO;
    _saved=index;
    return YES;
}
- (NSArray *)discover:(NSArray<NSURL *> *)urls {
    if (![self loadIndex]) return nil;
    NSFileManager *fm=NSFileManager.defaultManager;
    NSMutableDictionary *existing=[_saved mutableCopy],*byStamp=[NSMutableDictionary new],*byPath=[NSMutableDictionary new];
    [existing addEntriesFromDictionary:_pending];
    for (NSString *key in existing) {
        byStamp[existing[key][@"stamp"]]=key;
        byPath[existing[key][@"path"]]=key;
    }
    NSMutableSet *seen=[NSMutableSet new];
    NSMutableArray *picked=[NSMutableArray new];
    void (^consider)(NSURL *)=^(NSURL *candidate) {
        @autoreleasepool {
            if (!RCType(candidate)) return;
            NSString *stamp=RCFingerprint(candidate);
            if (!stamp || [seen containsObject:stamp]) return;
            [seen addObject:stamp];
            NSString *key=byStamp[stamp]?:byPath[candidate.path]?:[@"local-" stringByAppendingString:NSUUID.UUID.UUIDString];
            NSDictionary *saved=self.saved[key];
            BOOL known=[saved[@"stamp"] isEqual:stamp] && [saved[@"path"] isEqual:candidate.path] &&
                [fm isReadableFileAtPath:candidate.path] && [fm isReadableFileAtPath:[self chartURL:saved[@"revision"]].path];
            NSDictionary *meta=nil;
            @try { meta=known?saved[@"meta"]:RCMetadata(candidate); }
            @catch (NSException *e) { meta=nil; }
            if (!meta) {
                // Report the filename, never a grant. RCID rejects this prefix,
                // even if an older valid recording occupied the same path.
                [picked addObject:@{@"invalid":@YES,@"filename":candidate.lastPathComponent,
                    @"id":[@"invalid-" stringByAppendingString:NSUUID.UUID.UUIDString]}];
                return;
            }
            if (!known) self.pending[key]=@{@"path":candidate.path,@"stamp":stamp,@"meta":meta};
            else [self.pending removeObjectForKey:key];
            NSMutableDictionary *row=[meta mutableCopy];
            row[@"id"]=key;row[@"cached"]=@(known);
            [picked addObject:row];
        }
    };
    for (NSURL *source in urls) {
        if (!source.isFileURL) continue;
        NSURL *url=source.URLByResolvingSymlinksInPath;
        NSNumber *directory=nil;
        if (![url getResourceValue:&directory forKey:NSURLIsDirectoryKey error:nil]) continue;
        if (!directory.boolValue) { consider(url);continue; }
        NSDirectoryEnumerator<NSURL *> *iterator=[fm enumeratorAtURL:url includingPropertiesForKeys:@[NSURLIsSymbolicLinkKey]
            options:NSDirectoryEnumerationSkipsHiddenFiles|NSDirectoryEnumerationSkipsPackageDescendants
            errorHandler:^BOOL(NSURL *bad,NSError *error){return YES;}];
        for (NSURL *entry in iterator) {
            NSNumber *symlink=nil;
            if (![entry getResourceValue:&symlink forKey:NSURLIsSymbolicLinkKey error:nil] || symlink.boolValue) continue;
            consider(entry);
        }
    }
    return [picked sortedArrayUsingComparator:^NSComparisonResult(NSDictionary *a, NSDictionary *b){
        return [a[@"filename"] localizedStandardCompare:b[@"filename"]];
    }];
}
- (NSArray *)list {
    if (![self loadIndex]) return nil;
    NSMutableArray *songs=[NSMutableArray new];
    for (NSDictionary *entry in _saved.allValues) {
        NSMutableDictionary *summary=[entry[@"summary"] mutableCopy];
        if (!RCUnchanged(entry) || ![NSFileManager.defaultManager isReadableFileAtPath:[self chartURL:entry[@"revision"]].path])
            summary[@"missing"]=@YES;
        [songs addObject:summary];
    }
    return [songs sortedArrayUsingComparator:^NSComparisonResult(NSDictionary *a, NSDictionary *b) {
        return [a[@"id"] compare:b[@"id"]];
    }];
}
- (BOOL)save:(id)body forID:(NSString *)key {
    if (![self loadIndex] || !RCID(key) || ![body isKindOfClass:NSDictionary.class]) return NO;
    NSDictionary *entry=_pending[key]?:_saved[key];
    if (!entry || !RCUnchanged(entry)) return NO;
    NSMutableDictionary *song=[body mutableCopy];
    song[@"id"]=key;
    [song removeObjectsForKeys:@[@"buffer",@"stem",@"audio",@"path",@"missing"]];
    if (![NSJSONSerialization isValidJSONObject:song]) return NO;
    NSData *chart=[NSJSONSerialization dataWithJSONObject:song options:0 error:nil];
    NSFileManager *fm=NSFileManager.defaultManager;
    // Write a fresh revision first. If interrupted between these two writes,
    // the previous index and every completed track remain intact.
    NSString *revision=NSUUID.UUID.UUIDString;
    NSURL *url=[self chartURL:revision];
    if (!chart || ![fm createDirectoryAtURL:_directory withIntermediateDirectories:YES attributes:nil error:nil] ||
        ![chart writeToURL:url options:NSDataWritingAtomic error:nil]) return NO;
    [song removeObjectsForKeys:@[@"charts",@"energyTrack",@"parts"]];
    NSString *previous=_saved[key][@"revision"];
    NSMutableDictionary *next=[_saved mutableCopy];
    next[key]=@{@"path":entry[@"path"],@"stamp":entry[@"stamp"],@"meta":entry[@"meta"],@"summary":song,@"revision":revision};
    if (![self commit:next]) { [fm removeItemAtURL:url error:nil];return NO; }
    [_pending removeObjectForKey:key];
    if (previous) [fm removeItemAtURL:[self chartURL:previous] error:nil];
    return YES;
}
- (NSDictionary *)chart:(NSString *)key {
    if (![self loadIndex] || !RCID(key)) return nil;
    NSURL *url=[self chartURL:_saved[key][@"revision"]];
    NSData *data=url?[NSData dataWithContentsOfURL:url options:NSDataReadingMappedIfSafe error:nil]:nil;
    id song=data?[NSJSONSerialization JSONObjectWithData:data options:0 error:nil]:nil;
    return [song isKindOfClass:NSDictionary.class] && [song[@"id"] isEqual:key]?song:nil;
}
- (BOOL)forget:(NSString *)key {
    if (![self loadIndex] || !RCID(key)) return NO;
    NSDictionary *entry=_saved[key];
    if (entry) {
        NSMutableDictionary *next=[_saved mutableCopy];
        [next removeObjectForKey:key];
        if (![self commit:next]) return NO;
        // This generated JSON always lives under the private cache directory.
        [NSFileManager.defaultManager removeItemAtURL:[self chartURL:entry[@"revision"]] error:nil];
    }
    [_pending removeObjectForKey:key];
    return YES;
}
- (void)userContentController:(WKUserContentController *)controller didReceiveScriptMessage:(WKScriptMessage *)message
                 replyHandler:(void (^)(id,NSString *))reply {
    if (![message.name isEqual:@"crates"] || !message.frameInfo.isMainFrame ||
        !RCPage(message.webView.URL) || !RCPage(message.frameInfo.request.URL) ||
        ![message.body isKindOfClass:NSDictionary.class]) { reply(nil,@"Source refusée.");return; }
    NSDictionary *args=message.body;
    NSString *op=args[@"op"],*key=args[@"id"];
    if ([op isEqual:@"pick"]) {
        if (_choosing || !message.webView.window) {reply(nil,@"Sélection indisponible.");return;}
        _choosing=YES;
        NSOpenPanel *panel=NSOpenPanel.openPanel;
        panel.allowsMultipleSelection=YES;panel.canChooseFiles=YES;panel.canChooseDirectories=YES;
        panel.prompt=@"Importer";panel.message=@"Choisis des morceaux ou des dossiers. Les originaux restent à leur emplacement actuel.";
        [panel beginSheetModalForWindow:message.webView.window completionHandler:^(NSModalResponse result) {
            self.choosing=NO;
            if (result!=NSModalResponseOK) {reply(@[],nil);return;}
            NSArray *urls=panel.URLs;
            dispatch_async(self.worker, ^{
                @autoreleasepool {
                    NSArray *found=[self discover:urls];
                    dispatch_async(dispatch_get_main_queue(),^{ reply(found,found?nil:@"Index local indisponible."); });
                }
            });
        }];
        return;
    }
    dispatch_async(_worker,^{
        @autoreleasepool {
            id payload=nil;
            if ([op isEqual:@"list"]) payload=[self list];
            else if (RCID(key)) {
                if ([op isEqual:@"save"] && [self save:args[@"song"] forID:key]) payload=@YES;
                if ([op isEqual:@"forget"] && [self forget:key]) payload=@YES;
                if ([op isEqual:@"chart"]) payload=[self chart:key];
            }
            dispatch_async(dispatch_get_main_queue(),^{
                reply(payload,payload?nil:@"Impossible de lire ou d’enregistrer la partition locale. Sélectionne à nouveau le morceau.");
            });
        }
    });
}
- (NSDictionary *)entry:(NSString *)key {
    if (!RCID(key) || ![self loadIndex]) return nil;
    return _pending[key]?:_saved[key];
}
- (void)webView:(WKWebView *)view startURLSchemeTask:(id<WKURLSchemeTask>)task {
    NSURLRequest *request=task.request;
    NSURL *url=request.URL;
    if (![url.host isEqual:@"local"]) { [super webView:view startURLSchemeTask:task];return; }
    NSString *key=url.lastPathComponent;
    NSString *origin=[request valueForHTTPHeaderField:@"Origin"];
    if (!RCPage(view.URL) || !RCID(key) || ![request.HTTPMethod isEqual:@"GET"] ||
        (origin.length && ![origin isEqual:@"null"] && ![origin isEqual:@"file://"]) ||
        (request.mainDocumentURL.isFileURL && !RCPage(request.mainDocumentURL)) ||
        ![url.absoluteString isEqual:[@"riffline://local/" stringByAppendingString:key]]) {
        [task didFailWithError:[NSError errorWithDomain:NSURLErrorDomain code:NSURLErrorNoPermissionsToReadFile userInfo:nil]];
        return;
    }
    [self.working addObject:task];
    dispatch_async(_worker,^{
        NSDictionary *entry=[self entry:key];
        dispatch_async(dispatch_get_global_queue(QOS_CLASS_USER_INITIATED,0),^{
            @autoreleasepool { [self stream:entry address:url task:task]; }
        });
    });
}
// Stream bounded chunks with backpressure. WebKit callbacks and cancellation
// checks always execute on the main queue, as for the built-in library.
- (void)stream:(NSDictionary *)entry address:(NSURL *)address task:(id<WKURLSchemeTask>)task {
    NSURL *source=entry?[NSURL fileURLWithPath:entry[@"path"]]:nil;
    NSString *type=RCType(source);
    int fd=type?open(source.fileSystemRepresentation,O_RDONLY|O_NOFOLLOW|O_NONBLOCK|O_CLOEXEC):-1;
    struct stat s;
    BOOL ok=fd>=0 && !fstat(fd,&s) && [RCStamp(&s) isEqual:entry[@"stamp"]];
    __block BOOL alive=YES;
    if (ok) {
        NSDictionary *headers=@{@"Access-Control-Allow-Origin":@"*",@"Cache-Control":@"no-store",
            @"Content-Length":[NSString stringWithFormat:@"%lld",s.st_size],@"Content-Type":type};
        NSHTTPURLResponse *response=[[NSHTTPURLResponse alloc] initWithURL:address statusCode:200 HTTPVersion:@"HTTP/1.1" headerFields:headers];
        dispatch_sync(dispatch_get_main_queue(),^{
            if ((alive=[self.working containsObject:task])) [task didReceiveResponse:response];
        });
        off_t left=s.st_size;
        while (alive && left>0) {
            @autoreleasepool {
                NSMutableData *chunk=[NSMutableData dataWithLength:(NSUInteger)MIN(left,1024*1024)];
                ssize_t n=read(fd,chunk.mutableBytes,chunk.length);
                if (n<0 && errno==EINTR) continue;
                if (n<=0) {ok=NO;break;}
                left-=n;chunk.length=(NSUInteger)n;
                dispatch_sync(dispatch_get_main_queue(),^{
                    if ((alive=[self.working containsObject:task])) [task didReceiveData:chunk];
                });
            }
        }
        ok=ok && !fstat(fd,&s) && [RCStamp(&s) isEqual:entry[@"stamp"]];
    }
    if (fd>=0) close(fd);
    dispatch_async(dispatch_get_main_queue(),^{
        if (![self.working containsObject:task]) return;
        [self.working removeObject:task];
        if (ok) [task didFinish];
        else [task didFailWithError:[NSError errorWithDomain:NSURLErrorDomain code:NSURLErrorFileDoesNotExist userInfo:nil]];
    });
}
@end
