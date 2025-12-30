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
import com.goldarch.suppliers.ui.viewmodel.ActivityUiState
import com.goldarch.suppliers.ui.viewmodel.ActivityViewModel
import com.goldarch.suppliers.ui.viewmodel.ActivityViewModelFactory

@OptIn(ExperimentalMaterialApi::class)
@Composable
fun ActivityScreen(onActivitySelected: (String) -> Unit) {
    val repository = LocalSupabaseRepository.current
    val viewModel: ActivityViewModel = viewModel(factory = ActivityViewModelFactory(repository))
    val state by viewModel.state.collectAsState()
    val searchQuery = remember { mutableStateOf("") }
    val selectedFilter = remember { mutableStateOf<String?>(null) }
    val refreshing = state is ActivityUiState.Loading
    val pullRefreshState = rememberPullRefreshState(refreshing = refreshing, onRefresh = { viewModel.refresh() })

    Box(modifier = Modifier.fillMaxSize().padding(24.dp).pullRefresh(pullRefreshState)) {
        Column {
            Text(text = "Activity")
            OutlinedTextField(
                value = searchQuery.value,
                onValueChange = { searchQuery.value = it },
                label = { Text("Search activity") }
            )
            when (val current = state) {
                is ActivityUiState.Loading -> Text(text = "Loading activity...")
                is ActivityUiState.Error -> Text(text = current.message)
                is ActivityUiState.Success -> {
                    val options = listOf("All") + current.activities
                        .map { it.activityType }
                        .distinct()
                        .take(6)
                    FilterChips(
                        options = options,
                        selected = selectedFilter.value,
                        onSelected = { selectedFilter.value = it }
                    )
                    val filtered = current.activities.filter { activity ->
                        val query = searchQuery.value.trim().lowercase()
                        val matchesQuery = query.isEmpty() || listOfNotNull(
                            activity.title,
                            activity.activityType
                        ).any { it.lowercase().contains(query) }
                        val matchesFilter = selectedFilter.value?.let { activity.activityType.equals(it, true) } ?: true
                        matchesQuery && matchesFilter
                    }
                    LazyColumn(modifier = Modifier.padding(top = 12.dp)) {
                        items(filtered) { activity ->
                            Card(
                                modifier = Modifier
                                    .padding(vertical = 8.dp)
                                    .clickable { onActivitySelected(activity.id) },
                                colors = CardDefaults.cardColors()
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(text = activity.title)
                                    StatusChip(label = activity.activityType)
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
