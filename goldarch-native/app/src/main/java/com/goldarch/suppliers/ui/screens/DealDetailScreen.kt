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
import com.goldarch.suppliers.ui.viewmodel.DealDetailUiState
import com.goldarch.suppliers.ui.viewmodel.DealDetailViewModel
import com.goldarch.suppliers.ui.viewmodel.DealDetailViewModelFactory

@Composable
fun DealDetailScreen(dealId: String) {
    val repository = LocalSupabaseRepository.current
    val viewModel: DealDetailViewModel = viewModel(
        factory = DealDetailViewModelFactory(repository, dealId)
    )
    val state by viewModel.state.collectAsState()

    Column(modifier = Modifier.fillMaxSize().padding(24.dp)) {
        Text(text = "Deal Details")
        when (val current = state) {
            is DealDetailUiState.Loading -> Text(text = "Loading deal...")
            is DealDetailUiState.Error -> Text(text = current.message)
            is DealDetailUiState.Success -> {
                val deal = current.deal
                if (deal == null) {
                    Text(text = "Deal not found.")
                } else {
                    Text(text = deal.title)
                    StatusChip(label = deal.stage)
                    Text(text = "Estimated: ${deal.estimatedValue ?: 0.0} ${deal.currency}")
                    Text(text = "Probability: ${deal.probability ?: 0}%")
                }
            }
        }
    }
}
