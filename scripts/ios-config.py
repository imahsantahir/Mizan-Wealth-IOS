#!/usr/bin/env python3
"""Configure iOS Face ID, Firebase Google Sign-In, AppDelegate, and Capacitor plugins."""
import json
import os
import re
import shutil
import subprocess


def run(cmd):
    subprocess.run(cmd, check=False)


def configure_capacitor_json():
    for cfg_path in ["capacitor.config.json", "ios/App/App/capacitor.config.json"]:
        if os.path.exists(cfg_path):
            with open(cfg_path, "r", encoding="utf-8") as f:
                cfg = json.load(f)
            cfg.setdefault("plugins", {})
            cfg["plugins"]["FirebaseAuthentication"] = {
                "skipNativeAuth": False,
                "providers": ["google.com"],
            }
            with open(cfg_path, "w", encoding="utf-8") as f:
                json.dump(cfg, f, indent=2)
            print(f"[ios-config] Verified FirebaseAuthentication Google provider in {cfg_path}")


def configure_info_plist():
    plist = "ios/App/App/Info.plist"
    if not os.path.exists(plist):
        print(f"[ios-config] Skipping {plist} (not found)")
        return

    run(["/usr/libexec/PlistBuddy", "-c", "Delete :NSFaceIDUsageDescription", plist])
    run([
        "/usr/libexec/PlistBuddy",
        "-c",
        "Add :NSFaceIDUsageDescription string Unlock Mizan Wealth securely with Face ID.",
        plist,
    ])

    if not os.path.exists("GoogleService-Info.plist"):
        print("[ios-config] GoogleService-Info.plist not found at repo root; skipping Firebase iOS setup")
        return

    shutil.copyfile("GoogleService-Info.plist", "ios/App/App/GoogleService-Info.plist")

    client_id = subprocess.check_output(
        ["/usr/libexec/PlistBuddy", "-c", "Print :CLIENT_ID", "GoogleService-Info.plist"],
        text=True,
    ).strip()
    rev_id = subprocess.check_output(
        ["/usr/libexec/PlistBuddy", "-c", "Print :REVERSED_CLIENT_ID", "GoogleService-Info.plist"],
        text=True,
    ).strip()

    run(["/usr/libexec/PlistBuddy", "-c", "Delete :GIDClientID", plist])
    run(["/usr/libexec/PlistBuddy", "-c", f"Add :GIDClientID string {client_id}", plist])
    run(["/usr/libexec/PlistBuddy", "-c", "Delete :CFBundleURLTypes", plist])
    run(["/usr/libexec/PlistBuddy", "-c", "Add :CFBundleURLTypes array", plist])
    run(["/usr/libexec/PlistBuddy", "-c", "Add :CFBundleURLTypes:0 dict", plist])
    run(["/usr/libexec/PlistBuddy", "-c", "Add :CFBundleURLTypes:0:CFBundleTypeRole string Editor", plist])
    run(["/usr/libexec/PlistBuddy", "-c", "Add :CFBundleURLTypes:0:CFBundleURLSchemes array", plist])
    run(["/usr/libexec/PlistBuddy", "-c", f"Add :CFBundleURLTypes:0:CFBundleURLSchemes:0 string {rev_id}", plist])
    print("[ios-config] Configured Face ID, GIDClientID, and REVERSED_CLIENT_ID in Info.plist")


def register_pbxproj_google_plist():
    pbx_path = "ios/App/App.xcodeproj/project.pbxproj"
    if not os.path.exists(pbx_path) or not os.path.exists("GoogleService-Info.plist"):
        return
    with open(pbx_path, "r", encoding="utf-8") as f:
        pbx = f.read()
    if "GoogleService-Info.plist" in pbx:
        print("[ios-config] GoogleService-Info.plist already registered in project.pbxproj")
        return

    ref_id = "F1A2B3C4D5E60718293A4B5C"
    bld_id = "F1A2B3C4D5E60718293A4B5D"
    pbx = pbx.replace(
        "/* Begin PBXBuildFile section */\n",
        f"/* Begin PBXBuildFile section */\n\t\t{bld_id} /* GoogleService-Info.plist in Resources */ = {{isa = PBXBuildFile; fileRef = {ref_id} /* GoogleService-Info.plist */; }};\n",
        1,
    )
    pbx = pbx.replace(
        "/* Begin PBXFileReference section */\n",
        f"/* Begin PBXFileReference section */\n\t\t{ref_id} /* GoogleService-Info.plist */ = {{isa = PBXFileReference; fileEncoding = 4; lastKnownFileType = text.plist.xml; path = \"GoogleService-Info.plist\"; sourceTree = \"<group>\"; }};\n",
        1,
    )
    pbx = re.sub(
        r"(Info\.plist \*/,\n)",
        rf"\1\t\t\t\t{ref_id} /* GoogleService-Info.plist */,\n",
        pbx,
        count=1,
    )
    pbx = re.sub(
        r"(isa = PBXResourcesBuildPhase;[\s\S]*?files = \(\n)",
        rf"\1\t\t\t\t{bld_id} /* GoogleService-Info.plist in Resources */,\n",
        pbx,
        count=1,
    )
    with open(pbx_path, "w", encoding="utf-8") as f:
        f.write(pbx)
    print("[ios-config] Registered GoogleService-Info.plist in Xcode project.pbxproj")


def configure_app_delegate():
    ad_path = "ios/App/App/AppDelegate.swift"
    if not os.path.exists(ad_path) or not os.path.exists("GoogleService-Info.plist"):
        return
    with open(ad_path, "r", encoding="utf-8") as f:
        ad = f.read()
    if "import FirebaseCore" not in ad:
        ad = "import FirebaseCore\n" + ad
    if "FirebaseApp.configure()" not in ad:
        ad = ad.replace(
            "return true",
            "if FirebaseApp.app() == nil { FirebaseApp.configure() }\n        return true",
            1,
        )
    with open(ad_path, "w", encoding="utf-8") as f:
        f.write(ad)
    print("[ios-config] Configured FirebaseApp.configure() in AppDelegate.swift")


if __name__ == "__main__":
    configure_capacitor_json()
    configure_info_plist()
    register_pbxproj_google_plist()
    configure_app_delegate()
