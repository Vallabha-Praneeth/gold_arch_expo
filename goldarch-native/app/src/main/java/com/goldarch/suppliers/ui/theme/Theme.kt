package com.goldarch.suppliers.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.ui.graphics.Color

private val LightColors = lightColorScheme(
    primary = Color(0xFF1E4E8C),
    onPrimary = Color.White,
    secondary = Color(0xFF5A6B7C),
    onSecondary = Color.White,
    background = Color(0xFFF7F9FC),
    onBackground = Color(0xFF1C1B1F),
    surface = Color.White,
    onSurface = Color(0xFF1C1B1F)
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFF8AB4F8),
    onPrimary = Color(0xFF0A2A4A),
    secondary = Color(0xFF9FB0C2),
    onSecondary = Color(0xFF15202B),
    background = Color(0xFF0F1114),
    onBackground = Color(0xFFE6E1E5),
    surface = Color(0xFF151A20),
    onSurface = Color(0xFFE6E1E5)
)

@Composable
fun GoldarchTheme(content: @Composable () -> Unit) {
    val useDark = isSystemInDarkTheme()
    MaterialTheme(
        colorScheme = if (useDark) DarkColors else LightColors,
        content = content
    )
}
