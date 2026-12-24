# Torneio Aero Todes

Página estática (GitHub Pages) com os dados no Firestore. Quem visita só lê. Quem está na lista `admins` entra com a conta Google e lança placares.

| Arquivo | Função |
|---|---|
| `index.html` | A página inteira |
| `config.js` | Identificação do projeto Firebase (valores públicos) |
| `backend.js` | Conexão com o Firestore e login |
| `firestore.rules` | Quem pode ler e gravar |

## 1. Firebase

1. Em <https://console.firebase.google.com>, crie um projeto novo no plano Spark. Não use projeto de trabalho. O Google Analytics é dispensável.
2. **Firestore Database > Criar banco de dados**: edição Standard, modo de produção, região `southamerica-east1`.
3. **Firestore Database > Regras**: apague o conteúdo, cole o `firestore.rules` inteiro e publique.
4. **Firestore Database > Dados > Iniciar coleção**: ID da coleção `admins`. No documento, o ID é o seu e-mail do Google, em minúsculas. Adicione um campo qualquer, por exemplo `ativo` = `true`. Para outro organizador, crie mais um documento com o e-mail dele.
5. **Authentication > Método de login**: ative **Google**.
6. **Authentication > Configurações > Domínios autorizados**: adicione `jbcurty.github.io`.
7. **Configurações do projeto > Seus aplicativos > Web**: registre um app, sem Firebase Hosting, e copie `apiKey`, `authDomain`, `projectId` e `appId` para o `config.js`.

## 2. GitHub Pages

O site é publicado pela branch `main`, a partir da raiz. Para baixar, alterar e publicar o `config.js`:

```bash
git clone https://github.com/jbcurty/torneio-aero-todes.git
cd torneio-aero-todes
git add config.js
git commit -m "Configura o Firebase"
git push origin main
```

Edite o `config.js` depois do `cd` e antes do `git add`.

Endereço: <https://jbcurty.github.io/torneio-aero-todes/>

## 3. Primeiro acesso

1. Abra o site no Chrome ou no Safari (o navegador interno do WhatsApp costuma bloquear o login do Google).
2. Toque em **Entrar como organizador**, no fim da página.
3. Na aba **Organizar**, toque em **Restaurar cópia** e escolha o `torneio-copia.json`.

## 4. Verificar a segurança

Teste nesta ordem:

1. Em janela anônima, o ranking abre e as abas Lançar e Organizar não aparecem.
2. Com uma conta Google fora da lista, aparece "não está na lista de organizadores".
3. Sem login, a gravação direta é recusada. O comando lê o `config.js` e deve responder `403`:

```bash
PROJETO=$(sed -n 's/.*projectId: *"\([^"]*\)".*/\1/p' config.js)
curl -s -o /dev/null -w "%{http_code}\n" -X POST -H "Content-Type: application/json" -d '{"fields":{"name":{"stringValue":"invasor"}}}' "https://firestore.googleapis.com/v1/projects/$PROJETO/databases/(default)/documents/players?documentId=teste"
```

Se responder `200`, as regras não foram publicadas: refaça o passo 1.3 e apague o documento `teste` da coleção `players`.
