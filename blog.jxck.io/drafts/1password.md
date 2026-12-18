# 1Password はどうやって侵害されたのか、そこから学ぶこと

&nbsp;

LastPass は過去に漏洩をやらかし、 Bitwarden や Enpass もインシデントがあったので、最後の砦だった 1Password。ところが、ついにインシデントが報告されたね。

&nbsp;

Vault の中身は漏れてないけど、あの 1Password がどうやってやられたんだろう？というのは、かなり興味深かった。

&nbsp;

その報告が出たので、ざっくりどうやられたのか、そしてそこから学べる対策は何かを解説するよ。

&nbsp;

* November 2026 Security Incident: Technical Analysis \| 1Password  
  * [https\://1password.com/blog/security-incident-technical-analysis-nov-2026](https://1password.com/blog/security-incident-technical-analysis-nov-2026)

&nbsp;

ぎゅっとまとめると、やっぱ GitHub の運用なんだよなぁ。

&nbsp;

&nbsp;

# Contagious Interview(偽の採用面接)

まず、開発者の一人に Linked-In から採用試験の打診が来て、そこでコーディングコンテストが実施される。指示された Repo を Clone したら、それがマルウェアだったという手法だ。

&nbsp;

これは Contagious Interview (感染性の面接) と呼ばれ、過去には DMM BitCoin が廃業になった原因にもなってるよ。北朝鮮系の脅威アクターが、よく使う手法として知られている。

&nbsp;

なので「採用面接は自分の端末でやろう！」ってのが基本なんだけど、実は今回被害にあった 1Password の社員も、自分の端末で実施してたんだよね。

&nbsp;

ただし、開発用の Linux マシンに SSH できて、そこから接続されて、開発マシン内の GitHub CLI のアクセストークンが取られたところからすべてが始まる。

&nbsp;

つまり、ここで問題があったとすればこう

&nbsp;

1. 自分のマシンから開発環境への SSH ができた  
2. 開発マシンの GitHub CLI の Token が平文であった

&nbsp;

&nbsp;

SSH は確率済みのコネクションを使ったらしいから、 1Password 連携を誤って TouchID で Approve してしまったわけでは無いっぽい。

接続しっぱなしだったのかなぁ。

&nbsp;

&nbsp;

GitHub CLI の token は、ローカルだと KeyChain とかに保存されるけど、 Remote Linux だから、おそらく `~/.config/gh` のファイルに保存されてたんだろう。

また、 `gh auth login` で作ったトークンはかなりスコープが広いので、自分で Finegrained Token を出して環境変数で食わせるような作りになっていると、被害は狭めやすい。

一方、 SSH した先の Token って意外と上手く隠せないことあるんだよね。 1Password もローカルの TouchID じゃアンロックできないから、いちいち Master Password 入れたり、 Service Account 作らないとだし。

&nbsp;

# Compromised Workflow

次に攻撃者は、盗んだ Token で何ができるか、色々と探り始めた。

repo の clone して、コードを色々チェックしたり、 GitHub API を叩いて、得られる情報を集める。

&nbsp;

その中で、攻撃者は release workflow を改ざんして、登録されてる secrets を、マスキングされないようエンコード(base64 的な何か?)して Log 出力するコードに改ざんした。

&nbsp;

&nbsp;main と release ブランチしか保護されてなかったので、別のブランチを作りレビュー無しでマージ、 workflow を実行してログを API からダンプ。&nbsp;

&nbsp;

盗めた secrets は複数あるが、 Finegrained PAT や Read-only な AWS の Token など、使えないものも多々あった。だが、 GitHub App の Private Key も手に入り、そこには Write や Release の権限が付いていた。

&nbsp;

やっぱり、ここではレビュー無しで PR をマージして、 Workflow が実行できたりしたあたりは、改善できたね。

&nbsp;

&nbsp;

# Data Leakage

攻撃者は、バックエンドのコードを改ざんして、データベースをダンプする処理と、それを取得する API を仕込む。

ここも Tag の保護が緩かったので、 Push とちょっとした修正だけでデプロイに成功してしまった。

&nbsp;

ここは、承認されたコードだけが main にマージされ、リリース用のタグは自動化されたワークフローからしかつけられないようにしたいね。

&nbsp;

本番権限で DB にアクセスできたから、全件読み出して複数ファイルにし、それを顧客の添付ファイルを保存するストレージに置いて、その URL を取得。外からごっそりダウンロードしたと。

&nbsp;

開始からダンプまで 12分 くらいで実施されている。

&nbsp;

攻撃開始から、30分くらいで開発者が気づいてリリースを止め、環境をロールバックし、トークンを失効したりといった対応が始まった。

&nbsp;

つまり今回改ざんされたのは、バックエンドのコードだけだった。

&nbsp;

1Password で最悪なのは顧客の Vault が漏れることで、 Vault はローカルで Secret Key と Master Password で暗号化されている。つまり、バックエンドをどんなに侵害しても、 Vault 自体は漏れない。漏れたのは、アカウントの情報とかそういうの。

&nbsp;

もしこれで、アプリやフロントエンド、CLI などが改ざんされて、デプロイが成功してしまい、ユーザがそこに Secret Key や Master Password を入れてしまっていたら、 Vault が抜かれていた可能性もあるね。

&nbsp;

最悪の事態は免れたぽい。

&nbsp;

ちなみに、攻撃は全部同じ IP で、Shock Hosting っていう米国企業だけど、サーバは英国のホスティングサービスかららしい。

&nbsp;

# 再発防止

## 開発環境

&nbsp;

まず、私物 PC からの SSH、つまり企業のサーバに対する外部からのリモートアクセスを、技術的に塞いだ。

これは、 Twingate や Tailscale, Cisco Secure Access のような、 ZTNA(Zero Trust Network Access)を入れることで、サーバの SSH 自体は Firewall で塞ぎつつ、認証済みのネットワーク接続上をトンネルさせて SSH 接続をさせる方法だろう。

&nbsp;

&nbsp;

次に、開発用 Linux には、必須のセキュリティツールを入れないと社内のリソースにアクセスできないようにした。

これはおそらく、 MDM / EDR / Device Trust 周りのセットだろう。

&nbsp;

- MDM: デバイスの設定やソフトウェアを一元管理する  
- EDR: デバイス上の不審な動きを監視する  
- Device Trust: デバイスがセキュリティ要件を満たしているかをチェックする

&nbsp;

貸与 PC では最初からキッティングされていることも多いが、開発用 Linux までは強制してなかったのかもしれない。

&nbsp;

&nbsp;

## GitHub の管理

GitHub の管理も大きく見直している。

&nbsp;

まず、静的に登録した Secret をやめ、 CI Runner が Job ごとにクレデンシャルを発行する方法にした。

デフォルトブランチ(main)に、レビュー済みのコードのみがマージされており、許可されたリリースタグにのみ発行され、特定のコンテナレジストリのコンテナイメージ用の短命トークンを発行する。

おそらく Self Hosted Runnner 側に移し、発行権限と発行条件を満たした場合にのみ発行するようにしたのだろう。

&nbsp;

また、リリースタグとして `release/` を予約後にし、リリースはそこに限定した。権限を持つユーザがリリースすると、自動化の中でのみタグが付き、リポジトリ自身のイメージに公開される。これにより、ユーザ操作では `release/` prefix を付けられなくした。

&nbsp;

他にも以下を実施

&nbsp;

- Build Inputs: 共有ビルドキャッシュやベースイメージの更新をレビュー済みコードに限定。  
- Credential Scope: 過剰な権限を持つCIロールを削除。  
- Secrets: 長命なリリーストークンをRepository Secretsから保護されたEnvironment Secretsに移行。  
- Secure Defaults: サービステンプレートやリリースプロセスのセキュリティ設定を標準化。  
- Maintainer Access: 不要なメンテナー権限を削除し、最小権限化。  
- Detections: Ruleset、Environment、Repository Secretsの変更に対する検知を強化。

&nbsp;

&nbsp;

こうした設定周りは、Legitify などの Posture Management 系のサービスを使った対策も考えられるだろう。

&nbsp;

# Outro

結局入口は「人間を騙す」の部分になる。

騙されることは防げないため、騙されても一大事にならないように、環境は固めていく必要はある。

&nbsp;

また、 GitHub の設定の問題点も、特に今見つかった話ではない。

Org が大きく Repo も多いと、ガバナンスを効かせるのも難しいだろうが、ツールなどを併用して棚卸しをし、誰か一人のアカウントが奪われただけで、サービスが壊滅的な影響を受けるような状態を脱すのが理想だと言えそうだ。

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;

&nbsp;