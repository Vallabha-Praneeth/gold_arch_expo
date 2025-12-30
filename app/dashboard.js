import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { useDashboard } from '../hooks/useDashboard';
import { useTheme } from '../hooks/useTheme';
import { SkeletonMetricCard } from '../components/Skeleton';
import { AnimatedView } from '../components/AnimatedView';
import { AnimatedCard } from '../components/AnimatedButton';

function MetricCard({ title, value, subtitle, icon, color, onPress, index }) {
  const { colors } = useTheme();
  return (
    <AnimatedView animation="card" delay={index * 100} style={styles.metricCardWrapper}>
      <TouchableOpacity
        style={[styles.metricCard, { backgroundColor: colors.surface }]}
        onPress={onPress}
        disabled={!onPress}
        activeOpacity={0.7}
      >
        <View style={[styles.metricIcon, { backgroundColor: `${color}20` }]}>
          <Ionicons name={icon} size={22} color={color} />
        </View>
        <Text style={[styles.metricValue, { color: colors.text }]}>{value}</Text>
        <Text style={[styles.metricTitle, { color: colors.textSecondary }]} numberOfLines={1}>{title}</Text>
        {subtitle && <Text style={[styles.metricSubtitle, { color: colors.textTertiary }]} numberOfLines={1}>{subtitle}</Text>}
      </TouchableOpacity>
    </AnimatedView>
  );
}

function StageBar({ label, count, total, color }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <View style={styles.stageBar}>
      <View style={styles.stageHeader}>
        <Text style={styles.stageLabel}>{label}</Text>
        <Text style={styles.stageCount}>{count}</Text>
      </View>
      <View style={styles.stageBarContainer}>
        <View
          style={[
            styles.stageBarFill,
            { width: `${percentage}%`, backgroundColor: color }
          ]}
        />
      </View>
    </View>
  );
}

// Loading skeleton for dashboard
function LoadingSkeleton() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1 }}>
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Overview</Text>
        <View style={styles.metricsGrid}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonMetricCard key={i} />
          ))}
        </View>
      </View>
    </View>
  );
}

export default function DashboardScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);
  const dashboard = useDashboard();

  const handleRefresh = async () => {
    setRefreshing(true);
    // Force refresh by navigating away and back
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const loading = !dashboard.overview;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Dashboard</Text>
        <View style={{ width: 24 }} />
      </View>

      {loading ? (
        <LoadingSkeleton />
      ) : (
        <ScrollView
          style={styles.content}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              title="Pull to refresh"
              titleColor={colors.textSecondary}
            />
          }
        >
          {/* Overview Metrics */}
          <View style={[styles.section, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Overview</Text>
            <View style={styles.metricsGrid}>
              <MetricCard
                title="Suppliers"
                value={dashboard.overview.totalSuppliers}
                subtitle={`${dashboard.suppliers.verified} verified`}
                icon="business"
                color="#007AFF"
                index={0}
              />
              <MetricCard
                title="Active Projects"
                value={dashboard.overview.activeProjects}
                subtitle={`${dashboard.overview.totalProjects} total`}
                icon="folder"
                color="#5856D6"
                index={1}
              />
              <MetricCard
                title="Active Deals"
                value={dashboard.overview.activeDeals}
                subtitle={`${dashboard.overview.totalDeals} total`}
                icon="briefcase"
                color="#FF9500"
                index={2}
              />
              <MetricCard
                title="Quotes"
                value={dashboard.quotes.pending}
                subtitle={`${dashboard.quotes.total} total`}
                icon="document-text"
                color="#34C759"
                index={3}
              />
            </View>
          </View>

        {/* Pipeline Value */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pipeline</Text>
          <View style={styles.pipelineCard}>
            <View style={styles.pipelineRow}>
              <View>
                <Text style={styles.pipelineLabel}>Total Pipeline Value</Text>
                <Text style={styles.pipelineValue}>
                  ${(dashboard.deals.totalValue / 1000).toFixed(1)}K
                </Text>
              </View>
              <View style={styles.pipelineStats}>
                <Text style={styles.pipelineStat}>
                  {dashboard.deals.won} Won
                </Text>
                <Text style={styles.pipelineStat}>
                  {dashboard.deals.active} Active
                </Text>
                <Text style={[styles.pipelineStat, styles.pipelineStatLost]}>
                  {dashboard.deals.lost} Lost
                </Text>
              </View>
            </View>
            <View style={styles.winRateContainer}>
              <Text style={styles.winRateLabel}>Win Rate</Text>
              <Text style={styles.winRateValue}>
                {dashboard.deals.winRate.toFixed(1)}%
              </Text>
            </View>
          </View>
        </View>

        {/* Deal Pipeline by Stage */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Deals by Stage</Text>
          <View style={styles.stagesContainer}>
            <StageBar
              label="Inquiry"
              count={dashboard.deals.byStage.inquiry}
              total={dashboard.overview.totalDeals}
              color="#8E8E93"
            />
            <StageBar
              label="Quote Requested"
              count={dashboard.deals.byStage.quote_requested}
              total={dashboard.overview.totalDeals}
              color="#007AFF"
            />
            <StageBar
              label="Quote Received"
              count={dashboard.deals.byStage.quote_received}
              total={dashboard.overview.totalDeals}
              color="#5856D6"
            />
            <StageBar
              label="Negotiating"
              count={dashboard.deals.byStage.negotiating}
              total={dashboard.overview.totalDeals}
              color="#FF9500"
            />
            <StageBar
              label="PO Sent"
              count={dashboard.deals.byStage.po_sent}
              total={dashboard.overview.totalDeals}
              color="#FFB800"
            />
            <StageBar
              label="Confirmed"
              count={dashboard.deals.byStage.confirmed}
              total={dashboard.overview.totalDeals}
              color="#34C759"
            />
          </View>
        </View>

          {/* Top Suppliers */}
          <View style={[styles.section, { backgroundColor: colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Top Suppliers by Deals</Text>
            {dashboard.suppliers.topByDeals.length > 0 ? (
              dashboard.suppliers.topByDeals.map((supplier, index) => (
                <AnimatedCard
                  key={supplier.id}
                  onPress={() => router.push(`/supplier/${supplier.id}`)}
                >
                  <View style={styles.supplierCard}>
                    <View style={styles.supplierRank}>
                      <Text style={styles.supplierRankText}>#{index + 1}</Text>
                    </View>
                    <View style={styles.supplierInfo}>
                      <Text style={[styles.supplierName, { color: colors.text }]}>{supplier.name}</Text>
                      <Text style={[styles.supplierCity, { color: colors.textSecondary }]}>{supplier.city || 'No location'}</Text>
                    </View>
                    <View style={styles.supplierStats}>
                      <Text style={[styles.supplierDeals, { color: colors.primary }]}>{supplier.dealCount} deals</Text>
                      {supplier.rating && (
                        <View style={styles.supplierRating}>
                          <Ionicons name="star" size={14} color="#FFB800" />
                          <Text style={[styles.supplierRatingText, { color: colors.textSecondary }]}>
                            {supplier.rating.toFixed(1)}
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                </AnimatedCard>
              ))
            ) : (
              <Text style={[styles.emptyText, { color: colors.textTertiary }]}>No supplier data yet</Text>
            )}
          </View>

        {/* Project Status */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Projects by Status</Text>
          <View style={styles.projectStatusGrid}>
            <View style={styles.statusBadge}>
              <Text style={styles.statusCount}>{dashboard.projects.byStatus.planning}</Text>
              <Text style={styles.statusLabel}>Planning</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusCount}>{dashboard.projects.byStatus.design}</Text>
              <Text style={styles.statusLabel}>Design</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusCount}>{dashboard.projects.byStatus.procurement}</Text>
              <Text style={styles.statusLabel}>Procurement</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={styles.statusCount}>{dashboard.projects.byStatus.construction}</Text>
              <Text style={styles.statusLabel}>Construction</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={[styles.statusCount, styles.statusCountGreen]}>
                {dashboard.projects.byStatus.completed}
              </Text>
              <Text style={styles.statusLabel}>Completed</Text>
            </View>
            <View style={styles.statusBadge}>
              <Text style={[styles.statusCount, styles.statusCountGray]}>
                {dashboard.projects.byStatus.on_hold}
              </Text>
              <Text style={styles.statusLabel}>On Hold</Text>
            </View>
          </View>
        </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    width: 24,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  content: {
    flex: 1,
  },
  section: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1A1A1A',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCardWrapper: {
    width: '48%',
    marginBottom: 12,
  },
  metricCard: {
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    minHeight: 130,
    justifyContent: 'center',
  },
  metricIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 4,
    textAlign: 'center',
  },
  metricTitle: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 2,
    textAlign: 'center',
  },
  metricSubtitle: {
    fontSize: 10,
    textAlign: 'center',
  },
  pipelineCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  pipelineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  pipelineLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  pipelineValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#007AFF',
  },
  pipelineStats: {
    alignItems: 'flex-end',
    gap: 4,
  },
  pipelineStat: {
    fontSize: 14,
    color: '#34C759',
    fontWeight: '500',
  },
  pipelineStatLost: {
    color: '#DC3545',
  },
  winRateContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  winRateLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  winRateValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#34C759',
  },
  stagesContainer: {
    gap: 12,
  },
  stageBar: {},
  stageHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  stageLabel: {
    fontSize: 14,
    color: '#666',
  },
  stageCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  stageBarContainer: {
    height: 8,
    backgroundColor: '#F8F9FA',
    borderRadius: 4,
    overflow: 'hidden',
  },
  stageBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  supplierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginBottom: 8,
  },
  supplierRank: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  supplierRankText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  supplierInfo: {
    flex: 1,
  },
  supplierName: {
    fontSize: 15,
    fontWeight: '500',
    color: '#1A1A1A',
    marginBottom: 2,
  },
  supplierCity: {
    fontSize: 13,
    color: '#666',
  },
  supplierStats: {
    alignItems: 'flex-end',
    gap: 4,
  },
  supplierDeals: {
    fontSize: 14,
    fontWeight: '600',
    color: '#007AFF',
  },
  supplierRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  supplierRatingText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#666',
  },
  projectStatusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  statusBadge: {
    width: '33.33%',
    padding: 6,
    alignItems: 'center',
  },
  statusCount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#007AFF',
    marginBottom: 4,
  },
  statusCountGreen: {
    color: '#34C759',
  },
  statusCountGray: {
    color: '#8E8E93',
  },
  statusLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    paddingVertical: 20,
  },
});
