import { useState } from "react";
import { Modal, Pressable, ScrollView, Switch, Text, View } from "react-native";
import { useSession, useSignOut, type Role } from "@/features/auth";
import { Badge, Card } from "@/components/ui";
import { UserAvatar } from "./UserAvatar";

/*
 * Menu da conta: toque no avatar de iniciais abre "Perfil" e "Sair".
 *  - Perfil mostra um cartão com os dados da pessoa logada;
 *  - Sair limpa a sessão e volta para /login, onde ficam os dois botões de escolha de perfil.
 *
 * DEMONSTRAÇÃO: os campos abaixo de nome e perfil (matrícula, setor, e-mail) são um MODELO genérico
 * — o app ainda não lê esses dados do back-end (`/auth/me` devolve só e-mail, perfil e vínculo).
 * Trocar por dados reais antes de produção.
 */

type Campo = { rotulo: string; valor: string };

const PERFIL_GENERICO: Record<Role, { titulo: string; campos: Campo[] }> = {
  colaborador: {
    titulo: "Colaborador",
    campos: [
      { rotulo: "Matrícula", valor: "00000001" },
      { rotulo: "Setor", valor: "Tecnologia da Informação" },
      { rotulo: "E-mail", valor: "colaborador@ecofit.com" },
      { rotulo: "Unidade", valor: "Banco do Brasil — Sede" },
    ],
  },
  admin: {
    titulo: "Administrador",
    campos: [
      { rotulo: "Matrícula", valor: "00000000" },
      { rotulo: "Setor", valor: "Gestão da agenda" },
      { rotulo: "E-mail", valor: "admin@ecofit.com" },
      { rotulo: "Permissões", valor: "Agenda, horários e massoterapeutas" },
    ],
  },
};

type Preferencia = { chave: string; rotulo: string; descricao: string; padrao: boolean };

const CONFIGURACOES: Preferencia[] = [
  {
    chave: "lembrete",
    rotulo: "Lembrete da sessão",
    descricao: "Avisar no dia anterior ao atendimento.",
    padrao: true,
  },
  {
    chave: "novidades",
    rotulo: "Novos horários",
    descricao: "Avisar quando abrirem vagas na agenda.",
    padrao: true,
  },
  {
    chave: "email",
    rotulo: "Cópia por e-mail",
    descricao: "Receber a confirmação também no e-mail corporativo.",
    padrao: false,
  },
];

/** "Lucas Querubim" → "Lucas": no header do celular não cabe o nome inteiro. */
function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? nome;
}

/** Fundo escurecido que fecha ao toque — usado pelos dois modais. */
function Overlay({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Fechar"
      onPress={onClose}
      className="flex-1 justify-center bg-black/40 px-6"
    >
      {/* Para o toque dentro do cartão não fechar o modal. */}
      <Pressable onPress={() => {}}>{children}</Pressable>
    </Pressable>
  );
}

function ItemMenu({ children, onPress }: { children: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="px-5 py-4">
      <Text className="text-body font-semibold text-ink">{children}</Text>
    </Pressable>
  );
}

export function UserMenu() {
  const session = useSession();
  const sair = useSignOut();
  const [menuAberto, setMenuAberto] = useState(false);
  const [perfilAberto, setPerfilAberto] = useState(false);
  // DEMONSTRAÇÃO: as preferências vivem só nesta tela — não há endpoint para guardá-las.
  const [config, setConfig] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(CONFIGURACOES.map((item) => [item.chave, item.padrao])),
  );

  const perfil = PERFIL_GENERICO[session?.role ?? "colaborador"];

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={session ? `Conta de ${session.name}. Abrir menu.` : "Abrir menu da conta"}
        accessibilityHint="Perfil, configurações e sair."
        onPress={() => setMenuAberto(true)}
        hitSlop={8}
        className="max-w-[180px] flex-row items-center gap-2"
      >
        {/* O nome é o alvo do toque junto com o avatar: é onde a pessoa procura "sair". */}
        {session ? (
          <Text numberOfLines={1} className="shrink text-body-sm font-semibold text-ink">
            {primeiroNome(session.name)}
          </Text>
        ) : null}
        <UserAvatar />
      </Pressable>

      <Modal visible={menuAberto} transparent animationType="fade" onRequestClose={() => setMenuAberto(false)}>
        <Overlay onClose={() => setMenuAberto(false)}>
          <Card padding="none" className="overflow-hidden py-1">
            <View className="border-b border-border px-5 py-4">
              <Text className="text-body font-semibold text-ink">{session?.name ?? "Minha conta"}</Text>
              <Text className="text-label text-ink-secondary">{perfil.titulo}</Text>
            </View>
            <ItemMenu
              onPress={() => {
                setMenuAberto(false);
                setPerfilAberto(true);
              }}
            >
              Perfil e configurações
            </ItemMenu>
            <View className="h-px bg-border" />
            <ItemMenu
              onPress={() => {
                setMenuAberto(false);
                void sair();
              }}
            >
              Sair
            </ItemMenu>
          </Card>
        </Overlay>
      </Modal>

      <Modal visible={perfilAberto} transparent animationType="fade" onRequestClose={() => setPerfilAberto(false)}>
        <Overlay onClose={() => setPerfilAberto(false)}>
          <ScrollView className="max-h-[80%]" contentContainerClassName="grow-0">
            <Card padding="lg">
            {/* Voltar explícito: tocar fora fecha, mas não é descoberto por quem está no celular. */}
            <View className="mb-4 flex-row items-center justify-between">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Voltar"
                onPress={() => {
                  setPerfilAberto(false);
                  setMenuAberto(true);
                }}
                hitSlop={8}
              >
                <Text className="text-body font-semibold text-brand-blue">‹ Voltar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Fechar"
                onPress={() => setPerfilAberto(false)}
                hitSlop={8}
              >
                <Text className="text-body font-semibold text-ink-secondary">Fechar</Text>
              </Pressable>
            </View>

            <View className="mb-5 flex-row items-center gap-3">
              <View className="size-[52px] items-center justify-center rounded-full bg-blue-soft">
                <Text className="text-[18px] font-bold text-brand-blue">{session?.initials ?? ""}</Text>
              </View>
              <View className="flex-1">
                <Text accessibilityRole="header" className="font-display text-[18px] text-ink">
                  {session?.name ?? "—"}
                </Text>
                <Badge size="sm" className="mt-1 self-start">
                  {perfil.titulo.toUpperCase()}
                </Badge>
              </View>
            </View>

            {perfil.campos.map((campo) => (
              <View key={campo.rotulo} className="border-t border-border py-3">
                <Text className="text-label uppercase text-ink-secondary">{campo.rotulo}</Text>
                <Text className="text-body text-ink">{campo.valor}</Text>
              </View>
            ))}

            <Text className="mb-1 mt-6 font-display text-[15px] font-semibold text-ink">Configurações</Text>
            {CONFIGURACOES.map((item) => (
              <View key={item.chave} className="flex-row items-center gap-4 border-t border-border py-3">
                <View className="flex-1">
                  <Text className="text-body text-ink">{item.rotulo}</Text>
                  <Text className="text-label text-ink-secondary">{item.descricao}</Text>
                </View>
                <Switch
                  value={config[item.chave] ?? item.padrao}
                  onValueChange={(valor) => setConfig((atual) => ({ ...atual, [item.chave]: valor }))}
                  accessibilityLabel={item.rotulo}
                  trackColor={{ true: "#465fff", false: "#e2e3e7" }}
                />
              </View>
            ))}

            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setPerfilAberto(false);
                void sair();
              }}
              className="mt-5 h-[46px] items-center justify-center rounded-sm border border-border"
            >
              <Text className="text-button font-bold text-ink-secondary">Sair</Text>
            </Pressable>

            <Text className="mt-4 text-label text-ink-secondary">
              Dados e preferências de exemplo para demonstração: nada é gravado no servidor.
            </Text>
            </Card>
          </ScrollView>
        </Overlay>
      </Modal>
    </>
  );
}
