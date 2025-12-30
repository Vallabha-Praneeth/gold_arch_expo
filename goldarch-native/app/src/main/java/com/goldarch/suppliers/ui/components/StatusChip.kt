package com.goldarch.suppliers.ui.components

import androidx.compose.material3.AssistChip
import androidx.compose.material3.AssistChipDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

@Composable
fun StatusChip(label: String) {
    val (bg, fg) = statusColors(label)
    AssistChip(
        onClick = {},
        label = { Text(text = label) },
        colors = AssistChipDefaults.assistChipColors(
            containerColor = bg,
            labelColor = fg
        )
    )
}

private fun statusColors(label: String): Pair<Color, Color> {
    return when (label.lowercase()) {
        "pending", "inquiry", "planning" -> Color(0xFFFFF3CD) to Color(0xFF7A5A00)
        "in_progress", "quote_requested", "quote_received", "design" -> Color(0xFFE3F2FD) to Color(0xFF0D47A1)
        "negotiating", "procurement" -> Color(0xFFFFE0B2) to Color(0xFF7A4E00)
        "completed", "confirmed", "delivered", "verified" -> Color(0xFFE8F5E9) to Color(0xFF1B5E20)
        "featured" -> Color(0xFFFFF8E1) to Color(0xFF7A5A00)
        "cancelled", "lost", "on_hold", "rejected" -> Color(0xFFFFEBEE) to Color(0xFFB71C1C)
        else -> Color(0xFFEDE7F6) to Color(0xFF4527A0)
    }
}
