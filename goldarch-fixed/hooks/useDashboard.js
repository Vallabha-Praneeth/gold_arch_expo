import { useSuppliers } from './useSuppliers';
import { useProjects } from './useProjects';
import { useDeals } from './useDeals';
import { useQuotes } from './useQuotes';

export function useDashboard() {
  const { suppliers } = useSuppliers();
  const { projects } = useProjects();
  const { deals } = useDeals();
  const { quotes: allQuotes } = useQuotes();

  // Deal Analytics
  const dealsByStage = {
    inquiry: deals.filter(d => d.stage === 'inquiry').length,
    quote_requested: deals.filter(d => d.stage === 'quote_requested').length,
    quote_received: deals.filter(d => d.stage === 'quote_received').length,
    negotiating: deals.filter(d => d.stage === 'negotiating').length,
    po_sent: deals.filter(d => d.stage === 'po_sent').length,
    confirmed: deals.filter(d => d.stage === 'confirmed').length,
  };

  const totalPipelineValue = deals.reduce((sum, d) => sum + (d.estimated_value || 0), 0);
  const wonDeals = deals.filter(d => d.is_won).length;
  const lostDeals = deals.filter(d => d.stage === 'lost' || (d.probability === 0 && !d.is_won)).length;
  const activeDeals = deals.length - wonDeals - lostDeals;
  const winRate = deals.length > 0 ? (wonDeals / deals.length) * 100 : 0;

  // Project Analytics
  const projectsByStatus = {
    planning: projects.filter(p => p.status === 'planning').length,
    design: projects.filter(p => p.status === 'design').length,
    procurement: projects.filter(p => p.status === 'procurement').length,
    construction: projects.filter(p => p.status === 'construction').length,
    completed: projects.filter(p => p.status === 'completed').length,
    on_hold: projects.filter(p => p.status === 'on_hold').length,
  };

  const totalProjectValue = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
  const activeProjects = projects.filter(p =>
    p.status !== 'completed' && p.status !== 'on_hold'
  ).length;

  // Supplier Analytics
  const verifiedSuppliers = suppliers.filter(s => s.verified).length;
  const featuredSuppliers = suppliers.filter(s => s.featured).length;
  const ratedSuppliers = suppliers.filter(s => s.owner_rating && s.owner_rating > 0).length;
  const avgSupplierRating = ratedSuppliers > 0
    ? suppliers
        .filter(s => s.owner_rating)
        .reduce((sum, s) => sum + s.owner_rating, 0) / ratedSuppliers
    : 0;

  // Top suppliers by deals
  const supplierDeals = deals.reduce((acc, deal) => {
    if (deal.supplier_id) {
      acc[deal.supplier_id] = (acc[deal.supplier_id] || 0) + 1;
    }
    return acc;
  }, {});

  const topSuppliersByDeals = Object.entries(supplierDeals)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([supplierId, count]) => {
      const supplier = suppliers.find(s => s.id === supplierId);
      return {
        id: supplierId,
        name: supplier?.name || 'Unknown',
        city: supplier?.city,
        dealCount: count,
        rating: supplier?.owner_rating,
      };
    });

  // Quote Analytics
  const pendingQuotes = allQuotes.filter(q => q.status === 'pending').length;
  const acceptedQuotes = allQuotes.filter(q => q.status === 'accepted').length;
  const totalQuoteValue = allQuotes.reduce((sum, q) => sum + (q.total || 0), 0);

  // Recent activity summary
  const recentDeals = deals
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  const recentProjects = projects
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  return {
    overview: {
      totalSuppliers: suppliers.length,
      totalProjects: projects.length,
      totalDeals: deals.length,
      totalQuotes: allQuotes.length,
      activeDeals,
      activeProjects,
      pipelineValue: totalPipelineValue,
      winRate,
    },
    deals: {
      byStage: dealsByStage,
      totalValue: totalPipelineValue,
      won: wonDeals,
      lost: lostDeals,
      active: activeDeals,
      winRate,
      recent: recentDeals,
    },
    projects: {
      byStatus: projectsByStatus,
      totalValue: totalProjectValue,
      active: activeProjects,
      completed: projectsByStatus.completed,
      recent: recentProjects,
    },
    suppliers: {
      total: suppliers.length,
      verified: verifiedSuppliers,
      featured: featuredSuppliers,
      rated: ratedSuppliers,
      avgRating: avgSupplierRating,
      topByDeals: topSuppliersByDeals,
    },
    quotes: {
      total: allQuotes.length,
      pending: pendingQuotes,
      accepted: acceptedQuotes,
      totalValue: totalQuoteValue,
    },
  };
}
