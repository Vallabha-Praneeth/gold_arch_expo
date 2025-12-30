package com.goldarch.suppliers.data.di

import androidx.compose.runtime.staticCompositionLocalOf
import com.goldarch.suppliers.domain.repository.SupabaseRepository

val LocalSupabaseRepository = staticCompositionLocalOf<SupabaseRepository> {
    error("SupabaseRepository not provided")
}
