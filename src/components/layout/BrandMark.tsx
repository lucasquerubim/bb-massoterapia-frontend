import { Image } from "react-native";

/**
 * Marca do produto: o símbolo do Banco do Brasil (`assets/bb-logo.png`), que substitui o
 * `assets/icon.png` usado como placeholder enquanto o `bb-logo.jpg` do design não existia.
 *
 * MARCA REGISTRADA: o símbolo é marca registrada do Banco do Brasil S.A. e é usado aqui
 * exclusivamente em contexto acadêmico, sem vínculo, endosso ou autorização da instituição.
 *
 * O arquivo é quadrado (512x512), então `cover` não deforma a imagem — largura e altura
 * recebem o mesmo `size`. O texto "EcoFit" ao lado já nomeia a marca, então a imagem
 * permanece decorativa para leitores de tela.
 */
export function BrandMark({ size = 30 }: { size?: number }) {
  return (
    <Image
      accessibilityElementsHidden
      source={require("../../../assets/bb-logo.png")}
      style={{ width: size, height: size, borderRadius: 6 }}
      resizeMode="cover"
    />
  );
}
