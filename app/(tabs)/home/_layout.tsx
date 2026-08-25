import { Stack } from 'expo-router';
import { View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Logo from '~/assets/logo_black.svg';
import i18n from 'i18next';

const TITLES = {
  notFollowingBack: i18n.t('home.layout.notFollowingBackTitle'),
  notFollowingYouBack: i18n.t('home.layout.notFollowingYouBackTitle'),
  recentlyUnfollowed: i18n.t('home.layout.recentlyUnfollowedTitle'),
  recentlyFollowed: i18n.t('home.layout.recentlyFollowedTitle'),
};

function LogoHeader() {
  return (
    <SafeAreaView>
      <View className="mt-2 items-center justify-center">
        <Logo width={160} height={30} />
      </View>
    </SafeAreaView>
  );
}

export default function HomeLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="list"
        options={{
          presentation: 'modal',
          headerShown: false,
        }}
      />
    </Stack>
  );
}
