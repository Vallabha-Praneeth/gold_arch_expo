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
import com.goldarch.suppliers.ui.viewmodel.MaterialsUiState
import com.goldarch.suppliers.ui.viewmodel.MaterialsViewModel
import com.goldarch.suppliers.ui.viewmodel.MaterialsViewModelFactory

@OptIn(ExperimentalMaterialApi::class)
@Composable
fun MaterialsScreen(onMaterialSelected: (String) -> Unit) {
    val repository = LocalSupabaseRepository.current
    val viewModel: MaterialsViewModel = viewModel(factory = MaterialsViewModelFactory(repository))
    val state by viewModel.state.collectAsState()
    val searchQuery = remember { mutableStateOf("") }
    val selectedFilter = remember { mutableStateOf<String?>(null) }
    val refreshing = state is MaterialsUiState.Loading
    val pullRefreshState = rememberPullRefreshState(refreshing = refreshing, onRefresh = { viewModel.refresh() })

    Box(modifier = Modifier.fillMaxSize().padding(24.dp).pullRefresh(pullRefreshState)) {
        Column {
            Text(text = "Materials / BOM")
            OutlinedTextField(
                value = searchQuery.value,
                onValueChange = { searchQuery.value = it },
                label = { Text("Search materials") }
            )
            FilterChips(
                options = listOf("All", "pending", "ordered", "received"),
                selected = selectedFilter.value,
                onSelected = { selectedFilter.value = it }
            )
            when (val current = state) {
                is MaterialsUiState.Loading -> Text(text = "Loading materials...")
                is MaterialsUiState.Error -> Text(text = current.message)
                is MaterialsUiState.Success -> {
                    val filtered = current.items.filter { item ->
                        val query = searchQuery.value.trim().lowercase()
                        val matchesQuery = query.isEmpty() || item.itemName.lowercase().contains(query)
                        val matchesFilter = selectedFilter.value?.let { item.status.equals(it, true) } ?: true
                        matchesQuery && matchesFilter
                    }
                    LazyColumn(modifier = Modifier.padding(top = 12.dp)) {
                        items(filtered) { item ->
                            Card(
                                modifier = Modifier
                                    .padding(vertical = 8.dp)
                                    .clickable { onMaterialSelected(item.id) },
                                colors = CardDefaults.cardColors()
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(text = item.itemName)
                                    StatusChip(label = item.status)
                                    Text(text = "Qty: ${item.quantity ?: 0.0} ${item.unit ?: ""}")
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
