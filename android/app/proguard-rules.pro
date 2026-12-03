# --- React Native 0.78 & New Architecture ---
-keep class com.facebook.react.turbomodule.** { *; }
-keep class com.facebook.jni.** { *; }
-dontwarn com.facebook.jni.**
-keepattributes Signature, InnerClasses, AnnotationDefault, EnclosingMethod

# --- Reanimated 4 & Worklets (Fixes the 98% Hang) ---
-keep class com.swmansion.reanimated.** { *; }
-dontwarn com.swmansion.reanimated.**
-keep class com.swmansion.worklets.** { *; }
-dontwarn com.swmansion.worklets.**

# --- Common Libraries in your package.json ---
-keep class com.airbnb.lottie.** { *; }
-keep class com.horcrux.svg.** { *; }
-keep class com.reactnativecommunity.netinfo.** { *; }
-keep class com.reactnativecommunity.asyncstorage.** { *; }

# --- Avoid over-optimization of your own bridge code ---
-keep class com.searchgetindia.** { *; }