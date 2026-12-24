#pragma once
#include <IOKit/IOCFPlugIn.h>
#include <IOKit/usb/IOUSBLib.h>
#include <string.h>
#include <unistd.h>
#include <time.h>

/* This receiver presents a single vendor class interrupt interface in PC mode.
   Never take ownership away from another application or a system driver. */
static void *kramerPlugin(io_service_t service, bool device) {
    IOCFPlugInInterface **factory = NULL;
    SInt32 score = 0;
    void *result = NULL;
    IOReturn error = IOCreatePlugInInterfaceForService(
        service, device ? kIOUSBDeviceUserClientTypeID : kIOUSBInterfaceUserClientTypeID,
        kIOCFPlugInInterfaceID, &factory, &score);
    if (error || !factory) return NULL;
    CFUUIDRef uuid = device ? kIOUSBDeviceInterfaceID : kIOUSBInterfaceInterfaceID;
    HRESULT hr = (*factory)->QueryInterface(factory, CFUUIDGetUUIDBytes(uuid), &result);
    (*factory)->Release(factory);
    return hr == S_OK ? result : NULL;
}

enum KramerStatus { KramerUnavailable = -1, KramerAbsent, KramerWaiting, KramerActive };

static bool kramerReport(const UInt8 *data, UInt32 length, UInt16 *mask) {
    if (length < 20 || data[0] != 0 || data[1] != 20) return false;
    *mask = (UInt16)(data[2] | (data[3] << 8));
    return true;
}

static int kramerStream(IOUSBInterfaceInterface **interface,
                        void (*notify)(int), void (*receive)(UInt16, const UInt8 *)) {
    UInt8 count = 0;
    if ((*interface)->GetNumEndpoints(interface, &count)) return KramerUnavailable;
    for (int i = 1; i <= count; i++) {
        UInt8 dir, number, type, interval;
        UInt16 size;
        if ((*interface)->GetPipeProperties(interface, i, &dir, &number,
                                              &type, &size, &interval)) continue;
        if (dir != kUSBIn || number != 1 || type != kUSBInterrupt ||
            size < 20 || size > 64) continue;

        notify(KramerWaiting);
        int previous = -1;
        UInt8 analog[10] = {0};
        uint64_t lastAxes = 0;
        for (;;) {
            UInt8 bytes[64];
            UInt32 length = size;
            IOReturn result = (*interface)->ReadPipe(interface, i, bytes, &length);
            if (result) return KramerAbsent;
            UInt16 mask;
            if (!kramerReport(bytes, length, &mask)) continue;
            // Never rate-limit switches. Coalesce only movement on analog channels.
            uint64_t now = clock_gettime_nsec_np(CLOCK_UPTIME_RAW);
            bool axes = previous == -1 || (memcmp(analog,bytes+4,10) && (now-lastAxes>=16000000 || previous!=mask));
            if (mask==previous && !axes) continue;
            if (axes) { memcpy(analog,bytes+4,10); lastAxes=now; }
            previous = mask;
            receive(mask,axes ? bytes : NULL);
        }
    }
    return KramerUnavailable;
}

static int kramerOpenInterface(IOUSBDeviceInterface **device, void (*notify)(int),
                               void (*receive)(UInt16, const UInt8 *)) {
    UInt8 config = 0;
    if ((*device)->GetConfiguration(device, &config)) return KramerUnavailable;
    if (config == 0 && (*device)->SetConfiguration(device, 1)) return KramerUnavailable;
    IOUSBFindInterfaceRequest request = { 255, 93, 1, kIOUSBFindInterfaceDontCare };
    io_iterator_t iterator = IO_OBJECT_NULL;
    if ((*device)->CreateInterfaceIterator(device, &request, &iterator))
        return KramerUnavailable;
    io_service_t service = IOIteratorNext(iterator);
    IOObjectRelease(iterator);
    if (!service) return KramerUnavailable;
    IOUSBInterfaceInterface **interface = kramerPlugin(service, false);
    IOObjectRelease(service);
    if (!interface) return KramerUnavailable;
    int state = KramerUnavailable;
    if (!(*interface)->USBInterfaceOpen(interface)) {
        state = kramerStream(interface, notify, receive);
        (*interface)->USBInterfaceClose(interface);
    }
    (*interface)->Release(interface);
    return state;
}

// Two independent pipes. Identify receivers by registry entry, even when
// two identical units have the same product name and no serial number.
#include <pthread.h>
static pthread_mutex_t kramerGroupLock = PTHREAD_MUTEX_INITIALIZER;
static uint64_t receiverIDs[2];
static int readKramer(int slot, void (*notify)(int), void (*receive)(UInt16, const UInt8 *)) {
    io_iterator_t it = IO_OBJECT_NULL;
    if (IOServiceGetMatchingServices(0, IOServiceMatching("IOUSBHostDevice"), &it))
        return KramerAbsent;
    io_service_t service;
    IOUSBDeviceInterface **device = NULL;
    bool found = false;
    pthread_mutex_lock(&kramerGroupLock);
    while ((service = IOIteratorNext(it))) {
        io_name_t name = {0};
        IORegistryEntryGetName(service, name);
        uint64_t rid = 0;
        if (strcmp(name, "Kramer Guitar") == 0 &&
            !IORegistryEntryGetRegistryEntryID(service, &rid) && rid &&
            rid != receiverIDs[1-slot] && (!slot || receiverIDs[0])) {
            found = true;
            device = kramerPlugin(service, true);
            if (device) receiverIDs[slot] = rid;
        }
        IOObjectRelease(service);
        if (device) break;
    }
    pthread_mutex_unlock(&kramerGroupLock);
    IOObjectRelease(it);
    if (!device) return found ? KramerUnavailable : KramerAbsent;
    UInt16 vendor = 0, product = 0;
    (*device)->GetDeviceVendor(device, &vendor);
    (*device)->GetDeviceProduct(device, &product);
    int state = KramerAbsent;
    if (vendor == 0x1430 && product == 0x4748) {
        state = KramerUnavailable;
        if (!(*device)->USBDeviceOpen(device)) {
            state = kramerOpenInterface(device, notify, receive);
            (*device)->USBDeviceClose(device);
        }
    }
    (*device)->Release(device);
    pthread_mutex_lock(&kramerGroupLock);
    receiverIDs[slot] = 0;
    pthread_mutex_unlock(&kramerGroupLock);
    return state;
}
