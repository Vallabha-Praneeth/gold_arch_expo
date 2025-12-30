package com.goldarch.suppliers

import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.navigation.NavHostController
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.compose.ui.platform.LocalContext
import com.goldarch.suppliers.data.api.AuthClient
import com.goldarch.suppliers.data.api.SupabaseClient
import com.goldarch.suppliers.data.di.LocalAuthRepository
import com.goldarch.suppliers.data.di.LocalSessionStore
import com.goldarch.suppliers.data.di.LocalSupabaseRepository
import com.goldarch.suppliers.data.repository.AuthRepositoryImpl
import com.goldarch.suppliers.data.repository.SupabaseRepositoryImpl
import com.goldarch.suppliers.data.session.SessionStore
import com.goldarch.suppliers.ui.screens.DashboardScreen
import com.goldarch.suppliers.ui.screens.LoginScreen
import com.goldarch.suppliers.ui.screens.SupplierDetailScreen
import com.goldarch.suppliers.ui.screens.SupplierListScreen
import com.goldarch.suppliers.ui.screens.QuoteDetailScreen
import com.goldarch.suppliers.ui.screens.QuotesScreen
import com.goldarch.suppliers.ui.screens.MaterialDetailScreen
import com.goldarch.suppliers.ui.screens.MaterialsScreen
import com.goldarch.suppliers.ui.screens.ProjectDetailScreen
import com.goldarch.suppliers.ui.screens.ProjectsScreen
import com.goldarch.suppliers.ui.screens.DealDetailScreen
import com.goldarch.suppliers.ui.screens.DealsScreen
import com.goldarch.suppliers.ui.screens.TaskDetailScreen
import com.goldarch.suppliers.ui.screens.TasksScreen
import com.goldarch.suppliers.ui.screens.ActivityDetailScreen
import com.goldarch.suppliers.ui.screens.ActivityScreen

@Composable
fun GoldarchApp(modifier: Modifier = Modifier) {
    val navController = rememberNavController()
    val appState = remember(navController) { AppState(navController) }
    val context = LocalContext.current
    val sessionStore = remember(context) { SessionStore(context) }
    val supabaseRepository = remember(context) {
        val service = SupabaseClient(context, sessionStore).createService()
        SupabaseRepositoryImpl(service)
    }
    val authRepository = remember(context) {
        val service = AuthClient(context).createService()
        AuthRepositoryImpl(service)
    }

    CompositionLocalProvider(
        LocalSupabaseRepository provides supabaseRepository,
        LocalAuthRepository provides authRepository,
        LocalSessionStore provides sessionStore
    ) {
        AppScaffold(appState = appState, modifier = modifier) {
            GoldarchNavHost(navController = navController)
        }
    }
}

@Composable
private fun GoldarchNavHost(navController: NavHostController) {
    NavHost(navController = navController, startDestination = AppDestination.Login.route) {
        composable(AppDestination.Login.route) {
            LoginScreen(onLoginSuccess = { navController.navigate(AppDestination.Dashboard.route) })
        }
        composable(AppDestination.Dashboard.route) { DashboardScreen() }
        composable(AppDestination.Suppliers.route) { SupplierListScreen(onSupplierSelected = { id ->
            navController.navigate(AppDestination.SupplierDetail.routeWithId(id))
        }) }
        composable(AppDestination.SupplierDetail.route) { backStack ->
            val supplierId = backStack.arguments?.getString(AppDestination.SupplierDetail.argId).orEmpty()
            SupplierDetailScreen(supplierId = supplierId)
        }
        composable(AppDestination.Quotes.route) { QuotesScreen(onQuoteSelected = { id ->
            navController.navigate(AppDestination.QuoteDetail.routeWithId(id))
        }) }
        composable(AppDestination.QuoteDetail.route) { backStack ->
            val quoteId = backStack.arguments?.getString(AppDestination.QuoteDetail.argId).orEmpty()
            QuoteDetailScreen(quoteId = quoteId)
        }
        composable(AppDestination.Materials.route) { MaterialsScreen(onMaterialSelected = { id ->
            navController.navigate(AppDestination.MaterialDetail.routeWithId(id))
        }) }
        composable(AppDestination.MaterialDetail.route) { backStack ->
            val materialId = backStack.arguments?.getString(AppDestination.MaterialDetail.argId).orEmpty()
            MaterialDetailScreen(materialId = materialId)
        }
        composable(AppDestination.Projects.route) { ProjectsScreen(onProjectSelected = { id ->
            navController.navigate(AppDestination.ProjectDetail.routeWithId(id))
        }) }
        composable(AppDestination.ProjectDetail.route) { backStack ->
            val projectId = backStack.arguments?.getString(AppDestination.ProjectDetail.argId).orEmpty()
            ProjectDetailScreen(projectId = projectId)
        }
        composable(AppDestination.Deals.route) { DealsScreen(onDealSelected = { id ->
            navController.navigate(AppDestination.DealDetail.routeWithId(id))
        }) }
        composable(AppDestination.DealDetail.route) { backStack ->
            val dealId = backStack.arguments?.getString(AppDestination.DealDetail.argId).orEmpty()
            DealDetailScreen(dealId = dealId)
        }
        composable(AppDestination.Tasks.route) { TasksScreen(onTaskSelected = { id ->
            navController.navigate(AppDestination.TaskDetail.routeWithId(id))
        }) }
        composable(AppDestination.TaskDetail.route) { backStack ->
            val taskId = backStack.arguments?.getString(AppDestination.TaskDetail.argId).orEmpty()
            TaskDetailScreen(taskId = taskId)
        }
        composable(AppDestination.Activity.route) { ActivityScreen(onActivitySelected = { id ->
            navController.navigate(AppDestination.ActivityDetail.routeWithId(id))
        }) }
        composable(AppDestination.ActivityDetail.route) { backStack ->
            val activityId = backStack.arguments?.getString(AppDestination.ActivityDetail.argId).orEmpty()
            ActivityDetailScreen(activityId = activityId)
        }
    }
}
