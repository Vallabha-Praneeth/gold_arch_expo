package com.goldarch.suppliers

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.material3.Surface
import com.goldarch.suppliers.ui.theme.GoldarchTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent {
            GoldarchTheme {
                Surface {
                    GoldarchApp()
                }
            }
        }
    }
}
