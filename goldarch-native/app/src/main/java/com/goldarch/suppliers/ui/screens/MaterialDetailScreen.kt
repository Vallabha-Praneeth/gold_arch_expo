package com.goldarch.suppliers.ui.screens

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.goldarch.suppliers.data.di.LocalSupabaseRepository
import com.goldarch.suppliers.ui.components.StatusChip
import com.goldarch.suppliers.ui.viewmodel.MaterialDetailUiState
import com.goldarch.suppliers.ui.viewmodel.MaterialDetailViewModel
import com.goldarch.suppliers.ui.viewmodel.MaterialDetailViewModelFactory

@Composable
fun MaterialDetailScreen(materialId: String) {
    val repository = LocalSupabaseRepository.current
    val viewModel: MaterialDetailViewModel = viewModel(
        factory = MaterialDetailViewModelFactory(repository, materialId)
    )
    val state by viewModel.state.collectAsState()

    Column(modifier = Modifier.fillMaxSize().padding(24.dp)) {
        Text(text = "Material Details")
        when (val current = state) {
            is MaterialDetailUiState.Loading -> Text(text = "Loading material...")
            is MaterialDetailUiState.Error -> Text(text = current.message)
            is MaterialDetailUiState.Success -> {
                val item = current.item
                if (item == null) {
                    Text(text = "Material not found.")
                } else {
                    Text(text = item.itemName)
                    StatusChip(label = item.status)
                    Text(text = "Qty: ${item.quantity ?: 0.0} ${item.unit ?: ""}")
                    Text(text = "Notes: ${item.procurementNotes ?: "-"}")
                }
            }
        }
    }
}
