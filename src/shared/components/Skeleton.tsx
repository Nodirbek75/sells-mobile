import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { colors, spacing } from '../../constants';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = 4,
  style,
}) => {
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );

    animation.start();

    return () => animation.stop();
  }, [pulseAnim]);

  const opacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

interface SkeletonGroupProps {
  count?: number;
  style?: StyleProp<ViewStyle>;
}

export const ProductCardSkeleton: React.FC<SkeletonGroupProps> = ({
  count = 1,
  style,
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <Animated.View key={index} style={[styles.productCard, style]}>
          <Skeleton width="100%" height={80} borderRadius={8} />
          <Skeleton width="70%" height={16} style={styles.skeletonTitle} />
          <Skeleton width="40%" height={14} />
        </Animated.View>
      ))}
    </>
  );
};

export const ListItemSkeleton: React.FC<SkeletonGroupProps> = ({
  count = 1,
  style,
}) => {
  return (
    <>
      {Array.from({ length: count }).map((_, index) => (
        <Animated.View key={index} style={[styles.listItem, style]}>
          <Skeleton width={48} height={48} borderRadius={24} />
          <Animated.View style={styles.listItemContent}>
            <Skeleton width="60%" height={16} />
            <Skeleton width="40%" height={12} style={styles.skeletonSubtitle} />
          </Animated.View>
          <Skeleton width={60} height={16} />
        </Animated.View>
      ))}
    </>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: colors.border,
  },
  productCard: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  skeletonTitle: {
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  skeletonSubtitle: {
    marginTop: spacing.xs,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: spacing.md,
    borderRadius: 8,
    marginBottom: spacing.sm,
  },
  listItemContent: {
    flex: 1,
    marginLeft: spacing.md,
  },
});
