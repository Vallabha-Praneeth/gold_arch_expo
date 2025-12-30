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
import com.goldarch.suppliers.ui.viewmodel.QuoteDetailUiState
import com.goldarch.suppliers.ui.viewmodel.QuoteDetailViewModel
import com.goldarch.suppliers.ui.viewmodel.QuoteDetailViewModelFactory

@Composable
fun QuoteDetailScreen(quoteId: String) {
    val repository = LocalSupabaseRepository.current
    val viewModel: QuoteDetailViewModel = viewModel(
        factory = QuoteDetailViewModelFactory(repository, quoteId)
    )
    val state by viewModel.state.collectAsState()

    Column(modifier = Modifier.fillMaxSize().padding(24.dp)) {
        Text(text = "Quote Details")
        when (val current = state) {
            is QuoteDetailUiState.Loading -> Text(text = "Loading quote...")
            is QuoteDetailUiState.Error -> Text(text = current.message)
            is QuoteDetailUiState.Success -> {
                val quote = current.quote
                if (quote == null) {
                    Text(text = "Quote not found.")
                } else {
                    Text(text = quote.quoteNumber ?: "Quote")
                    StatusChip(label = quote.status)
                    Text(text = "Total: ${quote.total ?: 0.0} ${quote.currency}")
                    Text(text = "Valid until: ${quote.validUntil ?: "-"}")
                }
            }
        }
    }
}
