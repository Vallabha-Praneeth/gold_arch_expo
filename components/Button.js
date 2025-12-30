
import { TouchableOpacity } from 'react-native';
import * as Haptics from 'expo-haptics';

export default function Button({ onPress, children, haptic = true, ...props }) {
  const handlePress = () => {
    if (haptic) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    onPress();
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7} {...props}>
      {children}
    </TouchableOpacity>
  );
}
