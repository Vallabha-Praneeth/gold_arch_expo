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
import com.goldarch.suppliers.ui.viewmodel.SupplierDetailUiState
import com.goldarch.suppliers.ui.viewmodel.SupplierDetailViewModel
import com.goldarch.suppliers.ui.viewmodel.SupplierDetailViewModelFactory

@Composable
fun SupplierDetailScreen(supplierId: String) {
    val repository = LocalSupabaseRepository.current
    val viewModel: SupplierDetailViewModel = viewModel(
        factory = SupplierDetailViewModelFactory(repository, supplierId)
    )
    val state by viewModel.state.collectAsState()

    Column(modifier = Modifier.fillMaxSize().padding(24.dp)) {
        Text(text = "Supplier Details")
        when (val current = state) {
            is SupplierDetailUiState.Loading -> Text(text = "Loading supplier...")
            is SupplierDetailUiState.Error -> Text(text = current.message)
            is SupplierDetailUiState.Success -> {
                val supplier = current.supplier
                if (supplier == null) {
                    Text(text = "Supplier not found.")
                } else {
                    Text(text = supplier.name)
                    if (supplier.verified) StatusChip(label = "verified")
                    if (supplier.featured) StatusChip(label = "featured")
                    Text(text = supplier.city ?: "City not set")
                    Text(text = supplier.phone ?: "Phone not set")
                    Text(text = supplier.email ?: "Email not set")
                    Text(text = supplier.products ?: "Products not set")
                }
            }
        }
    }
}
