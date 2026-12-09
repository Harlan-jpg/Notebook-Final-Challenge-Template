plugins {
    alias(libs.plugins.android.application)
    alias(libs.plugins.kotlin.compose)
    // Reads app/google-services.json (download it from the Firebase console).
    alias(libs.plugins.google.services)
}

android {
    namespace = "edu.fhnw.notebookandroid"
    compileSdk {
        version = release(37)
    }

    defaultConfig {
        applicationId = "edu.fhnw.notebookandroid"
        minSdk = 24
        targetSdk = 37
        versionCode = 1
        versionName = "1.0"

        // The emulator normally reaches the computer it runs on at 10.0.2.2.
        // That bridge was timing out, so the app uses localhost instead, forwarded to the
        // Mac with: adb reverse tcp:3000 tcp:3000  (run again after each emulator restart).
        // To go back, use "\"http://10.0.2.2:3000\"".
        buildConfigField("String", "API_BASE_URL", "\"http://localhost:3000\"")
    }

    buildTypes {
        release {
            optimization {
                enable = true
                packageScope = setOf("androidx.**", "kotlin.**", "kotlinx.**")
            }
        }
    }
    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_11
        targetCompatibility = JavaVersion.VERSION_11
    }
    buildFeatures {
        compose = true
        buildConfig = true
    }
}

dependencies {
    implementation(platform(libs.androidx.compose.bom))
    implementation(libs.androidx.activity.compose)
    implementation(libs.androidx.compose.material3)
    implementation(libs.androidx.compose.ui)
    implementation(libs.androidx.compose.ui.graphics)
    implementation(libs.androidx.compose.ui.tooling.preview)
    implementation(libs.androidx.core.ktx)
    implementation(libs.androidx.lifecycle.runtime.ktx)
    implementation(platform(libs.firebase.bom))
    implementation(libs.firebase.auth)
    implementation(libs.kotlinx.coroutines.play.services)
    implementation(libs.okhttp)
    debugImplementation(libs.androidx.compose.ui.tooling)
    testImplementation(libs.junit)
    testImplementation(libs.org.json)
}