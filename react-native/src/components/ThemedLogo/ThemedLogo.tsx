import { Image } from 'react-native';

import { useThemedAsset } from '../../hooks';

const logoDark = require('../../../assets/logo.png');
const logoLight = require('../../../assets/logo-light.png');

type ThemedLogoProps = {
  className?: string;
};

function ThemedLogo({ className = 'my-8 mx-auto' }: ThemedLogoProps) {
  const logo = useThemedAsset({ light: logoDark, dark: logoLight });

  return (
    <Image
      source={logo}
      className={className}
      resizeMode="contain"
      style={{ width: 180, height: 48, alignSelf: 'center' }}
    />
  );
}

export default ThemedLogo;
