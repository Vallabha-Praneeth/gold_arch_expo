package com.goldarch.suppliers.ui.components

import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.FilterChip
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.unit.dp

@Composable
fun FilterChips(
    options: List<String>,
    selected: String?,
    onSelected: (String?) -> Unit
) {
    LazyRow(contentPadding = PaddingValues(vertical = 8.dp)) {
        items(options) { option ->
            val isSelected = selected == option
            FilterChip(
                selected = isSelected,
                onClick = { onSelected(if (isSelected || option == "All") null else option) },
                label = { Text(text = option) }
            )
        }
    }
}
