package com.goldarch.suppliers.data.di

import androidx.compose.runtime.staticCompositionLocalOf
import com.goldarch.suppliers.domain.repository.AuthRepository

val LocalAuthRepository = staticCompositionLocalOf<AuthRepository> {
    error("AuthRepository not provided")
}
