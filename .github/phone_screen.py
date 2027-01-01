"""What is on the phone's screen, as Android's own `uiautomator dump` writes it. That tool waits until nothing moves, and the
workout timer (GYM-473) moves every second, so this asks uiautomator2, which does not wait. Falls back to Android's tool."""
import time
phone = None
def read(adb):
    global phone
    for turn in range(3):
        try:
            if phone is None:
                import uiautomator2
                phone = uiautomator2.connect()
                try: phone.jsonrpc.setConfigurator({'waitForIdleTimeout': 0})
                except Exception as e: print('configurator:', str(e)[:120])
            return phone.dump_hierarchy(compressed=True)
        except Exception as e:
            print('screen reader:', type(e).__name__, str(e)[:160], flush=True); phone = None; time.sleep(2)
    adb('shell', 'uiautomator', 'dump', '--compressed', '/sdcard/ui.xml')
    return adb('shell', 'cat', '/sdcard/ui.xml')
