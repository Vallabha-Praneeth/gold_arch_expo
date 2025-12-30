package com.goldarch.suppliers

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

class AppState(val navController: androidx.navigation.NavHostController)

@Composable
fun AppScaffold(
    appState: AppState,
    modifier: Modifier = Modifier,
    content: @Composable (PaddingValues) -> Unit
) {
    Scaffold(
        modifier = modifier,
        bottomBar = {
            NavigationBar {
                AppDestinationBarItem(AppDestination.Dashboard, appState)
                AppDestinationBarItem(AppDestination.Suppliers, appState)
                AppDestinationBarItem(AppDestination.Quotes, appState)
                AppDestinationBarItem(AppDestination.Projects, appState)
            }
        }
    ) { padding ->
        Box(modifier = Modifier.padding(padding)) {
            content(padding)
        }
    }
}

@Composable
private fun AppDestinationBarItem(destination: AppDestination, appState: AppState) {
    NavigationBarItem(
        selected = false,
        onClick = { appState.navController.navigate(destination.route) },
        label = { Text(destination.route.replaceFirstChar { it.uppercaseChar() }) },
        icon = { Text("•") }
    )
}
