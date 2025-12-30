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
import com.goldarch.suppliers.ui.viewmodel.ProjectsUiState
import com.goldarch.suppliers.ui.viewmodel.ProjectsViewModel
import com.goldarch.suppliers.ui.viewmodel.ProjectsViewModelFactory

@OptIn(ExperimentalMaterialApi::class)
@Composable
fun ProjectsScreen(onProjectSelected: (String) -> Unit) {
    val repository = LocalSupabaseRepository.current
    val viewModel: ProjectsViewModel = viewModel(factory = ProjectsViewModelFactory(repository))
    val state by viewModel.state.collectAsState()
    val searchQuery = remember { mutableStateOf("") }
    val selectedFilter = remember { mutableStateOf<String?>(null) }
    val refreshing = state is ProjectsUiState.Loading
    val pullRefreshState = rememberPullRefreshState(refreshing = refreshing, onRefresh = { viewModel.refresh() })

    Box(modifier = Modifier.fillMaxSize().padding(24.dp).pullRefresh(pullRefreshState)) {
        Column {
            Text(text = "Projects")
            OutlinedTextField(
                value = searchQuery.value,
                onValueChange = { searchQuery.value = it },
                label = { Text("Search projects") }
            )
            FilterChips(
                options = listOf("All", "planning", "design", "procurement", "construction", "completed", "on_hold"),
                selected = selectedFilter.value,
                onSelected = { selectedFilter.value = it }
            )
            when (val current = state) {
                is ProjectsUiState.Loading -> Text(text = "Loading projects...")
                is ProjectsUiState.Error -> Text(text = current.message)
                is ProjectsUiState.Success -> {
                    val filtered = current.projects.filter { project ->
                        val query = searchQuery.value.trim().lowercase()
                        val matchesQuery = query.isEmpty() || project.name.lowercase().contains(query)
                        val matchesFilter = selectedFilter.value?.let { project.status.equals(it, true) } ?: true
                        matchesQuery && matchesFilter
                    }
                    LazyColumn(modifier = Modifier.padding(top = 12.dp)) {
                        items(filtered) { project ->
                            Card(
                                modifier = Modifier
                                    .padding(vertical = 8.dp)
                                    .clickable { onProjectSelected(project.id) },
                                colors = CardDefaults.cardColors()
                            ) {
                                Column(modifier = Modifier.padding(16.dp)) {
                                    Text(text = project.name)
                                    StatusChip(label = project.status)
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
