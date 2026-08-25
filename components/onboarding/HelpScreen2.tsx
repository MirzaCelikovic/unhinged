import { View, Text, Image, Dimensions, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import Button from '~/components/Button';
import { useAnalytics, Events } from '~/contexts/AnalyticsContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface HelpScreen2Props {
  onNext: () => void;
}

export default function HelpScreen2({ onNext }: HelpScreen2Props) {
  const { track } = useAnalytics();
  const { t } = useTranslation();
  return (
    <ScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1 }} bounces={false}>
      <Text className="mt-4 px-4 text-center font-roboto-extrablack text-4xl tracking-tighter">
        {t('onboarding.helpScreen2.title')}
      </Text>

      <View className="mt-8 overflow-hidden" style={{ height: 350 * 0.8 }}>
        <View className="flex-row" style={{ marginLeft: (SCREEN_WIDTH - 173) / 2 - 173 - 16 }}>
          <Image
            source={require('~/assets/onboarding_screen_2.png')}
            className="h-[350px] w-[173px] rounded-2xl"
            resizeMode="cover"
          />
          <Image
            source={require('~/assets/onboarding_screen_3.png')}
            className="mx-4 h-[350px] w-[173px] rounded-2xl"
            resizeMode="cover"
          />
          <Image
            source={require('~/assets/onboarding_screen_4.png')}
            className="h-[350px] w-[173px] rounded-2xl"
            resizeMode="cover"
          />
        </View>
      </View>

      <View className="flex-1" />

      <View className="px-4 pb-8">
        <Text className="text-center font-roboto-extrablack text-4xl">
          {t('onboarding.helpScreen2.subtitle')}
        </Text>
        <Text className="font-roboto mt-2 text-center text-base text-black">
          {t('onboarding.helpScreen2.description')}
        </Text>
        <View className="mt-6">
          <Button label={t('onboarding.helpScreen2.continueButton')} onPress={() => {
            track(Events.HWH2_COMPLETED);
            onNext();
          }} />
        </View>
      </View>
    </ScrollView>
  );
}
