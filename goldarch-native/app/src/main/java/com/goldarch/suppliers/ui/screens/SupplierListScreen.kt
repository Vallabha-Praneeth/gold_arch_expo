package com.goldarch.suppliers.ui.screens

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material.ExperimentalMaterialApi
import androidx.compose.material.pullrefresh.PullRefreshIndicator
import androidx.compose.material.pullrefresh.pullRefresh
import androidx.compose.material.pullrefresh.rememberPullRefreshState
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.goldarch.suppliers.data.di.LocalSupabaseRepository
import com.goldarch.suppliers.ui.components.FilterChips
import com.goldarch.suppliers.ui.components.StatusChip
import com.goldarch.suppliers.ui.viewmodel.SuppliersUiState
import com.goldarch.suppliers.ui.viewmodel.SuppliersViewModel
import com.goldarch.suppliers.ui.viewmodel.SuppliersViewModelFactory

@OptIn(ExperimentalMaterialApi::class)
@Composable
fun SupplierListScreen(onSupplierSelected: (String) -> Unit) {
    val repository = LocalSupabaseRepository.current
    val viewModel: SuppliersViewModel = viewModel(factory = SuppliersViewModelFactory(repository))
    val state by viewModel.state.collectAsState()
    val searchQuery = remember { mutableStateOf("") }
    val selectedFilter = remember { mutableStateOf<String?>(null) }
    val refreshing = state is SuppliersUiState.Loading
    val pullRefreshState = rememberPullRefreshState(refreshing = refreshing, onRefresh = { viewModel.refresh() })

    Box(modifier = Modifier.fillMaxSize().padding(24.dp).pullRefresh(pullRefreshState)) {
        Column {
            Text(text = "Suppliers")
            OutlinedTextField(
                value = searchQuery.value,
                onValueChange = { searchQuery.value = it },
                label = { Text("Search suppliers") }
            )
            FilterChips(
                options = listOf("All", "verified", "featured"),
                selected = selectedFilter.value,
                onSelected = { selectedFilter.value = it }
            )
            LazyColumn(modifier = Modifier.padding(top = 12.dp)) {
                when (val current = state) {
                    is SuppliersUiState.Loading -> item { Text(text = "Loading suppliers...") }
                    is SuppliersUiState.Error -> item { Text(text = current.message) }
                    is SuppliersUiState.Success -> {
                        val filtered = current.suppliers.filter { supplier ->
                            val query = searchQuery.value.trim().lowercase()
                            val matchesQuery = query.isEmpty() || listOfNotNull(
                                supplier.name,
                                supplier.city,
                                supplier.products
                            ).any { it.lowercase().contains(query) }
                            val matchesFilter = when (selectedFilter.value) {
                                "verified" -> supplier.verified
                                "featured" -> supplier.featured
                                else -> true
                            }
                            matchesQuery && matchesFilter
                        }
                        items(filtered) { supplier ->
                            Card(
                                modifier = Modifier
                                    .padding(vertical = 8.dp)
                                    .clickable { onSupplierSelected(supplier.id) },
                                colors = CardDefaults.cardColors()
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(text = supplier.name)
                                    Text(text = supplier.categoryId ?: "Uncategorized")
                                    Text(text = supplier.city ?: "City not set")
                                    if (supplier.verified) StatusChip(label = "verified")
                                    if (supplier.featured) StatusChip(label = "featured")
                                }
                            }
                        }
                    }
                }
            }
        }
        PullRefreshIndicator(
            refreshing = refreshing,
            state = pullRefreshState,
            modifier = Modifier.align(Alignment.TopCenter)
        )
    }
}
