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
import com.goldarch.suppliers.ui.viewmodel.ActivityDetailUiState
import com.goldarch.suppliers.ui.viewmodel.ActivityDetailViewModel
import com.goldarch.suppliers.ui.viewmodel.ActivityDetailViewModelFactory

@Composable
fun ActivityDetailScreen(activityId: String) {
    val repository = LocalSupabaseRepository.current
    val viewModel: ActivityDetailViewModel = viewModel(
        factory = ActivityDetailViewModelFactory(repository, activityId)
    )
    val state by viewModel.state.collectAsState()

    Column(modifier = Modifier.fillMaxSize().padding(24.dp)) {
        Text(text = "Activity Details")
        when (val current = state) {
            is ActivityDetailUiState.Loading -> Text(text = "Loading activity...")
            is ActivityDetailUiState.Error -> Text(text = current.message)
            is ActivityDetailUiState.Success -> {
                val activity = current.activity
                if (activity == null) {
                    Text(text = "Activity not found.")
                } else {
                    Text(text = activity.title)
                    StatusChip(label = activity.activityType)
                    Text(text = "Outcome: ${activity.outcome ?: "-"}")
                    Text(text = "Next follow-up: ${activity.nextFollowUpDate ?: "-"}")
                }
            }
        }
    }
}
