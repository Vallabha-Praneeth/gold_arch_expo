package com.goldarch.suppliers.data.di

import androidx.compose.runtime.staticCompositionLocalOf
import com.goldarch.suppliers.data.session.SessionStore

val LocalSessionStore = staticCompositionLocalOf<SessionStore> {
    error("SessionStore not provided")
}
