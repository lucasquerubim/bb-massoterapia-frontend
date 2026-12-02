import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Text, View } from "react-native";
import { BrandMark } from "@/components/layout";
import { Badge, Banner, Button, Card, Input } from "@/components/ui";
import { DEMO_LOGIN, demoDisponivel } from "@/lib/api/config";
import { getUserMessage } from "@/lib/errors";
import { homeFor } from "../routing";
import { loginSchema, type LoginValues } from "../schemas";
import { useSignIn } from "../hooks/use-sign-in";
import type { Role } from "../types";

/*
 * Login (handoff §02) — colaborador e administrador: mesmo card; o admin acrescenta o badge
 * "ÁREA ADMINISTRATIVA", título de 24px e não tem descrição nem "Esqueci minha senha" (design).
 * Card 420px: padding 40/36, sombra única do sistema.
 *
 * Estados de erro/loading do design: A VALIDAR — loading = botão desabilitado (mesmo rótulo);
 * falha = Banner de erro com mensagem mapeada.
 * "Esqueci minha senha": destino A DEFINIR no design → visível, sem ação, anunciado como indisponível.
 *
 * O campo "Matrícula" vira e-mail no adapter (`identifierToEmail`), porque `POST /auth/login` exige
 * `email` — ver docs/INTEGRACAO.md. O teclado é de e-mail para não atrapalhar quem digita o endereço.
 */
/*
 * ATALHO DE DEMONSTRAÇÃO — REMOVER ANTES DE PRODUÇÃO.
 * Os dois botões "ENTRAR COMO ..." evitam digitar matrícula e senha na apresentação, usando o fluxo
 * real (POST /auth/login → JWT → sessão). As contas vêm do `.env` (`EXPO_PUBLIC_DEMO_*`), porque
 * dependem do back-end apontado — ver `lib/api/config.ts`. Sem credencial configurada para um
 * perfil, o botão dele não aparece e só resta o formulário.
 */
const DEMO = {
  colaborador: { matricula: DEMO_LOGIN.colaborador, senha: DEMO_LOGIN.senha },
  admin: { matricula: DEMO_LOGIN.admin, senha: DEMO_LOGIN.senha },
};

export function LoginForm({ role = "colaborador" }: { role?: Role }) {
  const admin = role === "admin";
  const signIn = useSignIn(role);
  // Demonstração: um signIn por perfil, para que os dois botões funcionem em qualquer uma das telas.
  const signInColaborador = useSignIn("colaborador");
  const signInAdmin = useSignIn("admin");
  const [failure, setFailure] = useState<string | null>(null);
  const [demoLoading, setDemoLoading] = useState<Role | null>(null);
  const {
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { matricula: "", senha: "" } });

  const onSubmit = handleSubmit(async (values) => {
    setFailure(null);
    try {
      await signIn(values);
    } catch (error) {
      setFailure(getUserMessage(error));
      return;
    }
    router.replace(homeFor(role) as never);
  });

  /** Atalho de demonstração: mesmo fluxo do onSubmit, com credenciais fixas. REMOVER ANTES DE PRODUÇÃO. */
  async function entrarComoDemo(alvo: Role) {
    setFailure(null);
    setDemoLoading(alvo);
    try {
      await (alvo === "admin" ? signInAdmin(DEMO.admin) : signInColaborador(DEMO.colaborador));
    } catch (error) {
      setFailure(getUserMessage(error));
      return;
    } finally {
      setDemoLoading(null);
    }
    router.replace(homeFor(alvo) as never);
  }

  return (
    <Card padding="none" className="px-9 py-10">
      <View className="mb-7 flex-row items-center gap-2.5">
        <BrandMark size={32} />
        <Text className="font-display text-[17px] font-semibold text-ink">EcoFit</Text>
      </View>

      {admin ? (
        <>
          <Badge size="sm" className="mb-5">
            ÁREA ADMINISTRATIVA
          </Badge>
          <Text accessibilityRole="header" className="mb-6 font-display text-[24px] leading-[30px] text-ink">
            <Text className="font-normal">Gerencie a</Text>{" "}
            <Text className="font-bold text-brand-blue">agenda de sessões</Text>
          </Text>
        </>
      ) : (
        <>
          <Text accessibilityRole="header" className="mb-2 font-display text-[26px] leading-[32px] text-ink">
            <Text className="font-normal">Cuide de você,</Text>{" "}
            <Text className="font-bold text-brand-blue">agende sua sessão</Text>
          </Text>
          <Text className="mb-7 text-body text-ink-secondary">
            Acesse com suas credenciais corporativas do Banco do Brasil.
          </Text>
        </>
      )}

      {failure ? (
        <Banner variant="error" className="mb-4">
          {failure}
        </Banner>
      ) : null}

      {/* ATALHO DE DEMONSTRAÇÃO — REMOVER ANTES DE PRODUÇÃO. */}
      {demoDisponivel("colaborador") || demoDisponivel("admin") ? (
      <View className="mb-6 gap-2">
        {demoDisponivel("colaborador") ? (
        <Button
          size="lg"
          block
          textClassName="tracking-[0.4px]"
          onPress={() => void entrarComoDemo("colaborador")}
          disabled={demoLoading !== null || isSubmitting}
        >
          ENTRAR COMO COLABORADOR
        </Button>
        ) : null}
        {demoDisponivel("admin") ? (
        <Button
          variant="secondary"
          size="lg"
          block
          textClassName="tracking-[0.4px]"
          onPress={() => void entrarComoDemo("admin")}
          disabled={demoLoading !== null || isSubmitting}
        >
          ENTRAR COMO ADMINISTRADOR
        </Button>
        ) : null}
        <Text className="mt-1 text-center text-label text-ink-secondary">
          Acesso de demonstração — ou entre com suas credenciais abaixo.
        </Text>
      </View>
      ) : null}

      <View className="mb-4">
        <Input
          label="Matrícula"
          uppercaseLabel
          placeholder="00000000"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="username"
          error={errors.matricula?.message}
          onChangeText={(text) => setValue("matricula", text, { shouldValidate: false })}
        />
      </View>
      <View className="mb-6">
        <Input
          label="Senha"
          uppercaseLabel
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="password"
          error={errors.senha?.message}
          onChangeText={(text) => setValue("senha", text, { shouldValidate: false })}
          onSubmitEditing={() => void onSubmit()}
          returnKeyType="go"
        />
      </View>

      <Button size="lg" block textClassName="tracking-[0.4px]" onPress={() => void onSubmit()} disabled={isSubmitting}>
        Entrar
      </Button>

      {!admin ? (
        <Button
          variant="link"
          size="lg"
          block
          className="mt-1"
          accessibilityState={{ disabled: true }}
          accessibilityHint="Destino ainda não definido."
          disabled
        >
          Esqueci minha senha
        </Button>
      ) : null}
    </Card>
  );
}
