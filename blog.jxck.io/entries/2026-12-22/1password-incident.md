# [github][1password][security] 1Password はどうやって侵害されたのか、そこから学ぶこと

## Intro

LastPass は過去に漏洩をやらかし、Bitwarden にもインシデントがあったので、1Password は最後の砦だった。

ところが、ついにインシデントが報告されてしまった。

Vault の中身は漏れていないが、あの堅牢な 1Password がどうやられたのかは、かなり興味深い。

ちょうど「最後の脆弱性は人間」という話と「GitHub という単一障害点」という話を書こうとしていた。

この件は、その両方がまさしく突かれたインシデントだったため、この報告をベースに解説する。

この記事は、[サイバーセキュリティアドベントカレンダー](https://qiita.com/advent-calendar/2026/cyber-security-by-jxck) 7 日目である。


## 攻撃の流れ

1Password から詳細なレポートが出たため、これを元に流れを見ていく。

- November 2026 Security Incident: Technical Analysis | 1Password
  - https://1password.com/blog/security-incident-technical-analysis-nov-2026


### 偽の採用面接

まず、開発者の 1 人に LinkedIn から採用試験の打診が来て、そこでコーディングテストが実施される。指示された Repo を Clone したら、それがマルウェアだったという手法だ。

これは北朝鮮系の脅威アクターがよく使う手口として知られ、Contagious Interview(感染性の面接)と呼ばれるキャンペーンが有名だ。過去に DMM Bitcoin が廃業になった原因もこの手口だった。

そのため「採用面接は自分の端末でやろう!」というのが基本なのだが、実は今回被害にあった 1Password の社員も、自分の端末で実施していた。

ただし、その端末から開発用の Linux マシンへの SSH セッションがあったため、そこから開発マシン内の GitHub CLI のアクセストークンが取られたところから、すべてが始まる。

つまり、ここで問題があったとすれば以下だ。

1. 自分のマシンから開発環境への SSH ができた
2. 開発マシンの GitHub CLI の Token が秘匿されていなかった

SSH は確立済みのコネクションを使ったらしいので、1Password 連携を誤って Touch ID で Approve してしまったわけでは無いようだ。

GitHub CLI の Token は、ローカルだと Keychain などに保存されるが、Remote Linux なので、恐らく `~/.config/gh` のファイルに保存されていたのだろう。

また、`gh auth login` で作ったトークンはかなりスコープが広いので、自分で Fine-grained Token を出して環境変数で食わせるような作りになっていると、被害は狭めやすい。

一方、SSH した先の Token は、意外と上手く隠せないことがある。1Password もローカルの Touch ID ではアンロックできないので、いちいち Master Password を入れたり、Service Account を作ったりしないといけない。


### Workflow の侵害

次に攻撃者は、盗んだ Token で何ができるか、色々と探り始めた。

Repo を Clone して、コードを色々チェックしたり、GitHub API を叩いたりして、得られる情報を集める。

その中で、攻撃者は Release Workflow を改ざんし、登録されている Secrets を、マスキングされないようエンコード(base64 的な何か?)して Log 出力するようにした。

main と release ブランチは保護されていたが、同じ Repo 内の別ブランチで動く Workflow も Repository Secrets を参照できた。手動実行や PR の作成で、マージ前に改変済みの Workflow が動き、Secrets がログに出てしまった。

盗めた Secrets は複数あるが、Bot 用 PAT や Read-only な AWS の Token など、使えないものも多々あった。だが、GitHub App の Private Key も手に入り、そこにはコードやリリースへの Write 権限が付いていた。

実際、開発者の Token を失効させた後も、攻撃者はこの Private Key が失効する前に GitHub へのアクセスを取り戻している。トークンをローテーションする際は、開発者以外のトークンも対象に含める必要がある。

そもそも、Private Key を Workflow に渡していると、今回のように Workflow の改ざんだけで抜かれてしまう。

GitHub App の Private Key は非常に重要なクレデンシャルなので、読み出し不可な Vault に置き、署名専用にするのがベストプラクティスだ。

- Best practices for creating a GitHub App - GitHub Docs
  - https://docs.github.com/en/apps/creating-github-apps/about-creating-github-apps/best-practices-for-creating-a-github-app#private-keys

PR のマージにレビューを必須にしていても、レビュー前に動く CI にどの Secrets を渡すかは、別途制限する必要がある。


### Data Leakage

攻撃者は、バックエンドのコードを改ざんして、データベースをダンプする処理と、それを取得する API を仕込む。

1Password は、マージ前のレビューを組織共通の Ruleset で必須にしていた。一方、デプロイ方法はサービスごとに異なり、リリース用のタグの保護は各 Repo に任されていた。

通常は、レビューを経てマージされたコミットに自動でタグが付く。デプロイ側は「リリース用のタグが指すコミットはレビュー済み」という前提で動いていたが、この Repo の設定ではそれが保証されず、`release/` タグを付けるだけで未レビューのコードが本番に届いてしまった。

リリース用の Workflow 自体が書き換えられているため、デプロイに不要なステップは削られていた。Workflow の中にチェックを書いても、攻撃者はそれを消せてしまうため、もしリリースを止めるゲートを置くなら、Workflow の外である必要がある。

本番権限で DB にアクセスできたので、いくつかのテーブルを全件読み出して複数ファイルにし、それを顧客の添付ファイルを保存するストレージに置いて、その URL を取得した。そして、外からごっそりダウンロードしたとのことだ。

つまり今回改ざんされたのは、バックエンドのコードだけだった。

1Password で最悪なのは顧客の Vault が漏れることだが、Vault はローカルで Secret Key と Master Password で暗号化されている。つまり、バックエンドをどんなに侵害しても、Vault 自体は漏れない。漏れたのは、アカウントの情報などだ。

もしこれで、アプリやフロントエンド、CLI などが改ざんされて、デプロイが成功してしまい、ユーザがそこに Secret Key や Master Password を入れてしまっていたら、Vault が抜かれていた可能性もある。

最悪の事態は免れたようだ。

ちなみに、攻撃は全部同じ IP で、Shock Hosting というホスティングサービスの、英国サーバかららしい。


## 再発防止

改ざんからダンプまで 20 分程度で実施されている。

改ざんから 30 分くらいで、リリースを止め、環境をロールバックするといった対応が行われた。

GitHub に変なコミットが積まれているため、気づきやすかっただろう。しかし、攻撃を一通り終えるには十分すぎる時間だ。

ここに至る手前で行うべき対策があったことを、1Password 自体も認めている。


### 開発環境

人間を騙すほうが機械を騙すよりは楽なので、偽の採用面接や ClickFix のように、本人にマルウェアをインストールしてもらう手法は、非常に効果がある。

この開発者は、最低限のルール/マナーとして「私物マシンで実施」という選択をしていた。問題は、その「私物マシンで開発もしていた」の部分だろう。

本来、Bring your own device していない管理外のマシンは、開発環境に接続できてはならない。

そこでまず、私物 PC からの SSH、つまり企業のサーバに対する外部からのリモートアクセスを塞いだ。

これは、Twingate や Tailscale、Cisco Secure Access のような ZTNA(Zero Trust Network Access)を入れることで、外からの SSH 自体は Firewall で塞ぎつつ、管理デバイスのみが、認証済みのネットワーク接続上をトンネルして SSH 接続できる構成だろう。

次に、開発用 Linux に必須のセキュリティツールを入れないと社内のリソースにアクセスできないようにしている。

恐らく Device Trust を使って、MDM / EDR 周りのセットを強制したと思われる。

- MDM: デバイスの設定やソフトウェアを一元管理する
- EDR: デバイス上の不審な動きを監視し対応する

貸与 PC では最初からキッティングされていることも多いが、開発用 Linux までは強制していなかったのかもしれない。


### クレデンシャルの秘匿

1Password は触れていないが、筆者はここにもう 1 つの問題があると思っている。

開発環境にあるクレデンシャルは、Infostealer の格好の餌食であるため、秘匿することが求められる。

1Password は、まさしくクレデンシャルの秘匿と、Approve を伴った実行時取り出しに対応している。

- 1Password AC #8: 1Password CLI | blog.jxck.io
  - https://blog.jxck.io/entries/2025-11-11/cli.html

従って、隠す方法があり、1Password 社の開発者がそれを使っていないはずはないため、どうやって盗んだのかと思っていた。

ところが、今回盗まれた中で重要だったのは GitHub CLI のクレデンシャルだった。

実は GitHub CLI は、Mac なら Keychain などに保管し、盗まれないように隠しているため、1Password に入れる必要すらない。

問題は、ログインしているのが Remote Linux で、そこには Secret Service が無かったことだ。gnome-keyring などを自分で構築しなければ、`~/.config/gh/hosts.yml` に平文で保存されることになる。

また、`gh auth login` で生成されるトークンは、権限が非常に広い。

![GitHub CLI の Token の Scope](github-cli-token-scope.png#480x277)

この権限を狭めるには、自分で権限を絞った Fine-grained PAT を発行し、`gh auth login` する代わりに、`GH_TOKEN` で渡すのが筋となる。

これなら 1Password に保存し、`op` コマンドで `gh` を呼ぶといったこともできるだろう。

ところが、これも問題がある。

まず、`gh` を日常使いしていると、あらゆることを `gh` で行ったり、AI に使わせて自動化したくなり、そのたびに権限不足に阻まれると面倒になる。

結局、広い権限を付けてしまいがちなのだ。

広くても、1Password に保存して実行時に取り出せばかなり変わる。

ところが、Local の Mac 上でなら Touch ID で取り出せても、Remote Linux では Touch ID でアンロックできない。

毎回 Master Password を入れるとさすがに面倒すぎるので、Vault を絞った Service Account を発行して平文で登録することになる。

すると、正規化したら Fine-grained PAT を平文で書くのと同じになってしまう。

この問題は、1Password ユーザなら誰でも一度は思うところだろう。しかし、公式の対案は無い。

- Unlocking cli op sign in via ssh shell | 1Password Community
  - https://www.1password.community/developers-76/unlocking-cli-op-sign-in-via-ssh-shell-1648

SSH の Remote で実行した `op` コマンドの結果、取得するアイテムが Local から SSH で転送されるような構成が実現すると嬉しい。


### GitHub の管理

1Password は、今回の件を受け、GitHub の管理も大きく見直している。

まず、組織共通のタグの保護ルールで、`release/` で始まるタグの作成・変更・削除を、許可されたリリース用の自動化に限った。その自動化も、レビューを経てマージされたコミットにしかタグを付けない。

これは GitHub の Rulesets で実現できる。タグ名のパターンを指定して作成・変更・削除を制限し、Bypass List に入れた GitHub App だけを例外にする構成だ。

この組織共通のルール自体も、変更できるのは少数の管理者に限っている。独自のタグパターンを使う Repo も、同じ構造のルールで保護したとしている。

イメージの公開に必要なクレデンシャルは、Workflow から変更できない CI Runner 側の処理で、Job ごとに発行するようにした。Workflow の中に書くと攻撃者に改ざんされるため、Workflow の外にあることに意味がある。

発行対象はデフォルトブランチのレビュー済みコードか、承認された自動化が付けたリリースタグに限り、公開先もその Repo のコンテナイメージに絞っている。

こうした制限をクラウド側で実装する方法の 1 つに、GitHub Actions の OIDC がある。Repo やブランチなどの情報をクラウド側で検証し、条件に合う Job にだけ、権限を絞った短命トークンを発行できる。1Password は、パッケージ公開の多くで、事件前から OIDC を使っていた。

- デプロイメントのセキュリティ強化 - GitHub ドキュメント
  - https://docs.github.com/ja/actions/how-tos/secure-your-work/security-harden-deployments

Secrets は基本的に 1Password から渡していたが、Repository Secrets にも長命のリリース用トークンが残っていた。これを、保護された Environment の Secrets に移行している。

Environment の Secrets は、その Environment を参照する Job にしか渡らない。さらに、デプロイできるブランチやタグを制限したり、Reviewer の承認を必須にしたりできる。承認が必須なら、承認されるまで Job は Secrets にアクセスできない。別ブランチの Workflow から Secrets を読まれる問題は、これで塞げる。

あとは、当たり前だが、権限(User, Token, Actions etc)の棚卸しだ。

これにより、いよいよ「誰か 1 人の GitHub アカウントが侵害されても、簡単にはリリースできない」状態に近づける。

また、これら Rulesets / Environment / Secrets の変更について、Audit Log の監視を強化したらしい。恐らく SIEM 基盤への接続だろう。

これらの設定は、特に目新しくも特別でもない。GitHub も繰り返し啓蒙し、推奨してきたような構成だ。

といっても、組織が大きく Repo や User が多いと、徹底するのは難しいだろう。こうした設定の漏れを検出するには Legitify のような Posture Management 系のツールが、Workflow 自体の問題を検出するには zizmor のような静的解析ツールが使える。


## Outro

結局、入口は「人間を騙す」の部分になる。

騙されることは防げないため、騙されてもその 1 人のせいで全体が危殆化するのは避けるようにしたい。

特に近年では、npm や GitHub を突破口に広範にわたるインシデントが発生している。

様々なものを自動化した結果、最初のスイッチさえ押せれば、最後まで自動でたどり着けるピタゴラスイッチが増えてしまっているのだ。

このピタゴラスイッチの要所にゲートを置き、かつそれを迂回できないようにするためにも、あらゆるパイプラインを見直したい。