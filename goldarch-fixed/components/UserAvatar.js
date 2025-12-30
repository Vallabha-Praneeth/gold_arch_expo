import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Get initials from name
const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

// Generate color from string
const stringToColor = (str) => {
  if (!str) return '#007AFF';

  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  const colors = [
    '#007AFF', '#34C759', '#FF9500', '#FF3B30', '#5856D6',
    '#AF52DE', '#00C7BE', '#FF2D55', '#A2845E', '#5AC8FA',
  ];

  return colors[Math.abs(hash) % colors.length];
};

// Basic avatar component
export function UserAvatar({
  user,
  size = 40,
  onPress,
  showBadge = false,
  badgeIcon = 'checkmark',
  badgeColor = '#34C759',
}) {
  const name = user?.full_name || user?.email || '';
  const avatarUrl = user?.avatar_url;
  const initials = getInitials(name);
  const backgroundColor = stringToColor(name);

  const avatarContent = avatarUrl ? (
    <Image
      source={{ uri: avatarUrl }}
      style={[styles.image, { width: size, height: size, borderRadius: size / 2 }]}
    />
  ) : (
    <View
      style={[
        styles.initialsContainer,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
        }
      ]}
    >
      <Text style={[styles.initials, { fontSize: size * 0.4 }]}>
        {initials}
      </Text>
    </View>
  );

  const container = (
    <View style={styles.container}>
      {avatarContent}
      {showBadge && (
        <View
          style={[
            styles.badge,
            {
              backgroundColor: badgeColor,
              width: size * 0.35,
              height: size * 0.35,
              borderRadius: size * 0.175,
            }
          ]}
        >
          <Ionicons name={badgeIcon} size={size * 0.2} color="#fff" />
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {container}
      </TouchableOpacity>
    );
  }

  return container;
}

// Avatar with name
export function UserAvatarWithName({
  user,
  size = 40,
  onPress,
  subtitle,
  vertical = false,
}) {
  const name = user?.full_name || user?.email?.split('@')[0] || 'Unknown';

  const content = (
    <View style={[styles.withNameContainer, vertical && styles.withNameVertical]}>
      <UserAvatar user={user} size={size} />
      <View style={[styles.nameContainer, vertical && styles.nameContainerVertical]}>
        <Text style={styles.name} numberOfLines={1}>{name}</Text>
        {subtitle && <Text style={styles.subtitle} numberOfLines={1}>{subtitle}</Text>}
      </View>
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        {content}
      </TouchableOpacity>
    );
  }

  return content;
}

// Avatar group (stacked avatars)
export function AvatarGroup({ users, max = 4, size = 36, onPress }) {
  const displayUsers = users.slice(0, max);
  const remaining = users.length - max;

  return (
    <TouchableOpacity
      style={styles.groupContainer}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.7}
    >
      {displayUsers.map((user, index) => (
        <View
          key={user.id || index}
          style={[
            styles.groupAvatar,
            {
              marginLeft: index > 0 ? -size * 0.3 : 0,
              zIndex: displayUsers.length - index,
            }
          ]}
        >
          <UserAvatar user={user} size={size} />
        </View>
      ))}
      {remaining > 0 && (
        <View
          style={[
            styles.remainingBadge,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              marginLeft: -size * 0.3,
            }
          ]}
        >
          <Text style={[styles.remainingText, { fontSize: size * 0.35 }]}>
            +{remaining}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// User selector/picker
export function UserSelector({
  users,
  selectedId,
  onSelect,
  placeholder = 'Select user',
}) {
  const selectedUser = users.find(u => u.id === selectedId);

  return (
    <View style={styles.selectorContainer}>
      <Text style={styles.selectorLabel}>{placeholder}</Text>
      <View style={styles.selectorOptions}>
        {users.map((user) => (
          <TouchableOpacity
            key={user.id}
            style={[
              styles.selectorOption,
              selectedId === user.id && styles.selectorOptionSelected,
            ]}
            onPress={() => onSelect(user.id)}
          >
            <UserAvatar user={user} size={32} />
            <Text
              style={[
                styles.selectorOptionText,
                selectedId === user.id && styles.selectorOptionTextSelected,
              ]}
              numberOfLines={1}
            >
              {user.full_name || user.email}
            </Text>
            {selectedId === user.id && (
              <Ionicons name="checkmark-circle" size={20} color="#007AFF" />
            )}
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// Role badge
export function RoleBadge({ role, size = 'small' }) {
  const getRoleConfig = (role) => {
    const configs = {
      owner: { label: 'Owner', color: '#FF3B30', icon: 'shield' },
      admin: { label: 'Admin', color: '#FF9500', icon: 'key' },
      manager: { label: 'Manager', color: '#007AFF', icon: 'people' },
      procurement: { label: 'Procurement', color: '#34C759', icon: 'cart' },
      viewer: { label: 'Viewer', color: '#8E8E93', icon: 'eye' },
    };
    return configs[role] || configs.viewer;
  };

  const config = getRoleConfig(role);
  const isSmall = size === 'small';

  return (
    <View
      style={[
        styles.roleBadge,
        { backgroundColor: `${config.color}20` },
        isSmall && styles.roleBadgeSmall,
      ]}
    >
      <Ionicons name={config.icon} size={isSmall ? 12 : 14} color={config.color} />
      <Text
        style={[
          styles.roleBadgeText,
          { color: config.color },
          isSmall && styles.roleBadgeTextSmall,
        ]}
      >
        {config.label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  image: {
    resizeMode: 'cover',
  },
  initialsContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initials: {
    color: '#fff',
    fontWeight: '600',
  },
  badge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  // With name styles
  withNameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  withNameVertical: {
    flexDirection: 'column',
  },
  nameContainer: {
    marginLeft: 10,
    flex: 1,
  },
  nameContainerVertical: {
    marginLeft: 0,
    marginTop: 6,
    alignItems: 'center',
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  subtitle: {
    fontSize: 13,
    color: '#666',
    marginTop: 2,
  },
  // Avatar group styles
  groupContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  groupAvatar: {
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: 100,
  },
  remainingBadge: {
    backgroundColor: '#e9ecef',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  remainingText: {
    fontWeight: '600',
    color: '#666',
  },
  // Selector styles
  selectorContainer: {
    marginVertical: 8,
  },
  selectorLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
  },
  selectorOptions: {
    gap: 6,
  },
  selectorOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e9ecef',
    gap: 10,
  },
  selectorOptionSelected: {
    borderColor: '#007AFF',
    backgroundColor: '#007AFF10',
  },
  selectorOptionText: {
    flex: 1,
    fontSize: 14,
    color: '#1a1a1a',
  },
  selectorOptionTextSelected: {
    fontWeight: '600',
    color: '#007AFF',
  },
  // Role badge styles
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    gap: 4,
  },
  roleBadgeSmall: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  roleBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  roleBadgeTextSmall: {
    fontSize: 11,
  },
});
