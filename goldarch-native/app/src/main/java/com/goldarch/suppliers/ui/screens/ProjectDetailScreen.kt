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
import com.goldarch.suppliers.ui.viewmodel.ProjectDetailUiState
import com.goldarch.suppliers.ui.viewmodel.ProjectDetailViewModel
import com.goldarch.suppliers.ui.viewmodel.ProjectDetailViewModelFactory

@Composable
fun ProjectDetailScreen(projectId: String) {
    val repository = LocalSupabaseRepository.current
    val viewModel: ProjectDetailViewModel = viewModel(
        factory = ProjectDetailViewModelFactory(repository, projectId)
    )
    val state by viewModel.state.collectAsState()

    Column(modifier = Modifier.fillMaxSize().padding(24.dp)) {
        Text(text = "Project Details")
        when (val current = state) {
            is ProjectDetailUiState.Loading -> Text(text = "Loading project...")
            is ProjectDetailUiState.Error -> Text(text = current.message)
            is ProjectDetailUiState.Success -> {
                val project = current.project
                if (project == null) {
                    Text(text = "Project not found.")
                } else {
                    Text(text = project.name)
                    StatusChip(label = project.status)
                    Text(text = "Location: ${project.location ?: "-"}")
                    Text(text = "Budget: ${project.budget ?: 0.0}")
                }
            }
        }
    }
}
