// Top-level build file where you can add configuration options common to all sub-projects/modules.
// AGP's built-in Kotlin defaults to an older Kotlin Gradle plugin; this pins it to the
// catalog's Kotlin version so the compiler can read libraries built with newer Kotlin.
buildscript {
    repositories {
        mavenCentral()
    }
    dependencies {
        classpath(libs.kotlin.gradle.plugin)
    }
}

plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.google.services) apply false
}