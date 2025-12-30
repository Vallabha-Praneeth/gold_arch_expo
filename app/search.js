import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  SectionList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useGlobalSearch } from '../hooks/useGlobalSearch';

export default function SearchScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const results = useGlobalSearch(searchQuery);

  const sections = [
    {
      title: 'Suppliers',
      icon: 'business',
      data: results.suppliers,
      renderItem: (item) => (
        <TouchableOpacity
          style={styles.resultItem}
          onPress={() => router.push(`/supplier/${item.id}`)}
        >
          <View style={[styles.resultIcon, { backgroundColor: '#007AFF20' }]}>
            <Ionicons name="business" size={20} color="#007AFF" />
          </View>
          <View style={styles.resultContent}>
            <Text style={styles.resultTitle}>{item.name}</Text>
            <Text style={styles.resultSubtitle}>{item.city || 'No location'}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      ),
    },
    {
      title: 'Projects',
      icon: 'folder',
      data: results.projects,
      renderItem: (item) => (
        <TouchableOpacity
          style={styles.resultItem}
          onPress={() => router.push(`/project/${item.id}`)}
        >
          <View style={[styles.resultIcon, { backgroundColor: '#5856D620' }]}>
            <Ionicons name="folder" size={20} color="#5856D6" />
          </View>
          <View style={styles.resultContent}>
            <Text style={styles.resultTitle}>{item.name}</Text>
            <Text style={styles.resultSubtitle}>{item.status}</Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      ),
    },
    {
      title: 'Deals',
      icon: 'briefcase',
      data: results.deals,
      renderItem: (item) => (
        <TouchableOpacity
          style={styles.resultItem}
          onPress={() => router.push(`/deal/${item.id}`)}
        >
          <View style={[styles.resultIcon, { backgroundColor: '#FF950020' }]}>
            <Ionicons name="briefcase" size={20} color="#FF9500" />
          </View>
          <View style={styles.resultContent}>
            <Text style={styles.resultTitle}>{item.title}</Text>
            <Text style={styles.resultSubtitle}>
              {item.supplier?.name || 'No supplier'} • {item.stage}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      ),
    },
    {
      title: 'Quotes',
      icon: 'document-text',
      data: results.quotes,
      renderItem: (item) => (
        <TouchableOpacity
          style={styles.resultItem}
          onPress={() => router.push(`/quote/${item.id}`)}
        >
          <View style={[styles.resultIcon, { backgroundColor: '#34C75920' }]}>
            <Ionicons name="document-text" size={20} color="#34C759" />
          </View>
          <View style={styles.resultContent}>
            <Text style={styles.resultTitle}>
              {item.quote_number || `Q-${item.id.slice(0, 8)}`}
            </Text>
            <Text style={styles.resultSubtitle}>
              {item.supplier?.name || 'Unknown'} • ${(item.total || 0).toLocaleString()}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      ),
    },
  ].filter(section => section.data.length > 0);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#007AFF" />
        </TouchableOpacity>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search suppliers, projects, deals..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#999" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView style={styles.content}>
        {searchQuery.trim().length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>Search across everything</Text>
            <Text style={styles.emptySubtext}>
              Find suppliers, projects, deals, and quotes
            </Text>
          </View>
        )}

        {searchQuery.trim().length > 0 && results.total === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons name="search-outline" size={64} color="#ccc" />
            <Text style={styles.emptyText}>No results found</Text>
            <Text style={styles.emptySubtext}>
              Try a different search term
            </Text>
          </View>
        )}

        {searchQuery.trim().length > 0 && results.total > 0 && (
          <View style={styles.resultsHeader}>
            <Text style={styles.resultsCount}>
              {results.total} {results.total === 1 ? 'result' : 'results'} found
            </Text>
          </View>
        )}

        {sections.map((section) => (
          <View key={section.title} style={styles.section}>
            <View style={styles.sectionHeader}>
              <Ionicons name={section.icon} size={18} color="#666" />
              <Text style={styles.sectionTitle}>
                {section.title} ({section.data.length})
              </Text>
            </View>
            {section.data.map((item, index) => (
              <View key={item.id || index}>
                {section.renderItem(item)}
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  backButton: {
    marginRight: 12,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
    paddingHorizontal: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
    color: '#333',
  },
  content: {
    flex: 1,
  },
  resultsHeader: {
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  resultsCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginTop: 12,
    paddingBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F8F9FA',
  },
  resultIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  resultContent: {
    flex: 1,
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  resultSubtitle: {
    fontSize: 14,
    color: '#666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#666',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
});
