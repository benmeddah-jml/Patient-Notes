import React, { useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import type { Theme } from '@/src/theme';
import { Archive as ArchiveIcon } from 'lucide-react-native';

interface SwipeableCardProps {
  children: React.ReactNode;
  theme: Theme;
  onArchive: () => void;
  onPress?: () => void;
  style?: any;
}

const SWIPE_THRESHOLD = -120;
const SPRING_CONFIG = { damping: 30, stiffness: 300, mass: 0.8 };

export function SwipeableCard({ children, theme, onArchive, onPress, style }: SwipeableCardProps) {
  const translateX = useSharedValue(0);
  const archivedRef = useRef(false);

  const triggerArchive = () => {
    if (archivedRef.current) return;
    archivedRef.current = true;
    translateX.value = withTiming(-400, { duration: 200 }, () => {
      runOnJS(onArchive)();
    });
  };

  const pan = Gesture.Pan()
    .activeOffsetX([-15, 15])
    .failOffsetY(15)
    .onUpdate((e) => {
      if (e.translationX < 0) {
        translateX.value = e.translationX;
      }
    })
    .onEnd((e) => {
      if (translateX.value < SWIPE_THRESHOLD || e.velocityX < -800) {
        runOnJS(triggerArchive)();
      } else {
        translateX.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const bgStyle = useAnimatedStyle(() => {
    const reveal = interpolate(
      translateX.value,
      [0, -SWIPE_THRESHOLD],
      [0, 1],
      Extrapolation.CLAMP
    );
    return {
      opacity: reveal,
      transform: [{ scale: 0.8 + reveal * 0.2 }],
    };
  });

  // On web, gesture handler's pan captures touch events and blocks
  // the parent ScrollView from scrolling. Skip it entirely on web.
  if (Platform.OS === 'web') {
    return (
      <View style={[styles.wrapper, style]}>
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.85}
          style={styles.touchable}
        >
          {children}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.wrapper, style]}>
      <Animated.View style={[styles.archiveBg, { backgroundColor: theme.warning }, bgStyle]}>
        <View style={styles.archiveBgContent}>
          <ArchiveIcon size={28} color="#FFFFFF" />
          <Text style={styles.archiveBgText}>أرشفة</Text>
        </View>
      </Animated.View>

      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.cardHolder, animatedCardStyle]}>
          <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.85}
            style={styles.touchable}
          >
            {children}
          </TouchableOpacity>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    overflow: 'visible',
  },
  archiveBg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: 24,
  },
  archiveBgContent: {
    alignItems: 'center',
    gap: 4,
  },
  archiveBgText: {
    color: '#FFFFFF',
    fontFamily: 'Cairo-SemiBold',
    fontSize: 13,
  },
  cardHolder: {
    backgroundColor: 'transparent',
    zIndex: 1,
  },
  touchable: {
    width: '100%',
  },
});
