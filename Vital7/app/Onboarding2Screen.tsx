

import { View, Text, Image, TouchableOpacity, Dimensions, StyleSheet, SafeAreaView, StatusBar } from 'react-native';
import { colors } from '../components/theme/colors';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

export default function Onboarding2Screen() {
  const router = useRouter();
  const { height: screenHeight, width: screenWidth } = Dimensions.get('window');
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.white }}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.white} />
      <View style={{ flex: 1 }}>
        {/* Violet gradient background at the top */}
        <LinearGradient
          colors={["#b39ddb", colors.white]}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 0.7 }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, height: screenHeight * 0.55, zIndex: 0 }}
        />
        {/* Skip button */}
        <TouchableOpacity
          style={{ position: 'absolute', right: 24, top: 80, zIndex: 10 }}
          onPress={() => router.replace('/AuthScreen')}
        >
          <Text style={{ color: colors.black, fontSize: 16, fontWeight: 'bold' }}>Skip</Text>
        </TouchableOpacity>

        {/* Image at the top */}
        <View style={{ 
          position: 'absolute', 
          left: (screenWidth - Math.min(screenWidth * 0.88, 380)) / 2, 
          top: screenHeight * 0.14, 
          width: Math.min(screenWidth * 0.88, 380), 
          height: Math.min(screenHeight * 0.58, 620), 
          zIndex: 2 
        }}>
          <Image
            source={require('../assets/images/7xm 2.png')}
            style={{
              width: '100%',
              height: '100%',
              resizeMode: 'contain',
            }}
          />
        </View>

        {/* Additional gradient overlay for depth */}
        <LinearGradient
          colors={["transparent", "rgba(179, 157, 219, 0.3)"]}
          start={{ x: 0.5, y: 0.3 }}
          end={{ x: 0.5, y: 1 }}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1 }}
        />

        {/* Card at the bottom, overlapping image */}
        <View
          style={{
            position: 'absolute',
            left: 16,
            bottom: screenHeight * 0.08,
            width: screenWidth - 32,
            height: 230,
            borderRadius: 28,
            padding: 24,
            backgroundColor: 'transparent',
            overflow: 'hidden',

            zIndex: 3,
          }}
        >
        {/* Linear gradient background */}
        <LinearGradient
          colors={['#ffffff', '#faf7ff', '#f3f0ff']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={[StyleSheet.absoluteFill, { borderRadius: 28 }]}
        />
        <Text style={{ fontSize: 28, fontWeight: '600', marginBottom: 16, color: colors.black, lineHeight: 36 }}>
          Track your health and progress easily
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {/* Inactive indicator */}
            <View style={{
              width: 12,
              height: 4,
              borderRadius: 2,
              backgroundColor: '#E5E7EB',
              marginRight: 6
            }} />
            {/* Active indicator */}
            <View style={{
              width: 20,
              height: 4,
              borderRadius: 2,
              backgroundColor: colors.teal,
              marginRight: 6
            }} />
            {/* Inactive indicator */}
            <View style={{
              width: 12,
              height: 4,
              borderRadius: 2,
              backgroundColor: '#E5E7EB'
            }} />
          </View>
          
          <TouchableOpacity
            onPress={() => router.replace('/Onboarding3Screen')}
            style={{
              backgroundColor: colors.teal,
              width: 56,
              height: 56,
              borderRadius: 28,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ color: colors.white, fontSize: 32, fontWeight: 'bold', textAlign: 'center', lineHeight: 32 }}>→</Text>
          </TouchableOpacity>
        </View>
      </View>


      </View>
    </SafeAreaView>
  );
}
