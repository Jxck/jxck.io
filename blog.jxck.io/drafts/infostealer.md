# 「人間」という脆弱性と「騙されても大丈夫」な環境作り

## Intro

システムを騙すより、人間を騙す方が楽だ。

つまり、会社という組織には社員の数だけ脆弱性が存在すると思って良い。

「絶対に騙されない」は無理なので「騙されても絶対に大丈夫」な環境に、いかに近づけるかが問われている。


## Contagious Interview

攻撃者がリクルータを名乗って、LinkedIn で採用を持ちかける。

興味を持ったターゲットは、オンラインで面接を受けることにする。

面接官は、「コーディング試験をする」と言って、開発者に GitHub のリポジトリを Clone させ、`npm start` を実行させる。

これで、マルウェアの感染は完了だ。

相手が開発者じゃない場合は、「zoom の接続が悪い、改善のためにこのプラグインを入れて欲しい」とインストーラのリンクを渡される。

それをインストールしたら完了。

感染させるというより、自分で感染してもらうのだ。

そうすれば、インストールに必要な Approve なども取りやすく、形だけの面接をしているあいだに、必要な情報を一通り窃取できる。

感染してしまえば、そのマシンの上で社員が行う作業がだいたい全部できる。

その社員が仕事をしてののか、マルウェアが悪事を働いてるのか見分けが難しいため、自動的にブロックするのも難しい。

企業を標的とする場合、社員の誰かをマルウェアに感染させるのは、非常に効果的な入口だ。

先日の 1Password のインシデントも、まさしくこの攻撃が入口として始まった。

かつて DMM BitCoin が侵害され、サービス終了まで至ったのも、この攻撃が起点だ。


## Infostealer

ここで感染させるマルウェアは、基本的にはインストールしたユーザ権限でなんでもできる。

最も効果があるのは、ローカルにある様々な情報を収集することだ。この場合、マルウェアは Infostealer と呼ばれる。

特に開発者の端末には、様々なクレデンシャルが置かれていたり、本番・開発サーバへの接続が許可されている場合が多い。

代表的なのは、`.env` に書かれた平文のトークンや `.ssh/id_rsa` のような鍵などだ。

1Password の場合は、GitHub CLI 用の Access Token が窃取され、それを用いて GitHub 上でコミットやデプロイが行われた。

合わせて npm のトークンが盗まれれば、汚染されたパッケージが公開され、サプライチェーン攻撃に繋がった例もある。

トークン以外にも、3D (Document, Download, Desktop) フォルダは、基本的に機密の山だ。

サービスに対する大規模な攻撃には繋がらないかもしれないが、摂取されただけでなんであれ情報漏えいではあるので、企業にとっては痛手となる。

ただ、換金性が悪いためか、積極的には狙われてなさそうではある。


## クレデンシャルというターゲット

パスワードをテキストファイルに保存するような運用は、さすがにされなくなってきた。

しかし、それに類するはずの Access Token や、Private Key のようなファイルが、なぜか平文でローカルに置かれる運用が常態化している。

`.env` 自体は Git にコミットせず、各々がローカルで作成し、別途 slack の private channel で共有される Acces Token をそこに書き込んで使う。

ローテーションが面倒なので、Access Token は無期限だったり 1 年だったりすることも、よくあるだろう。

```
# Cloud
AWS_ACCESS_KEY_ID=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
AWS_SECRET_ACCESS_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
CLOUDFLARE_API_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# AI
OPENAI_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
ANTHROPIC_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# SaaS
STRIPE_SECRET_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SLACK_BOT_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
SENDGRID_API_KEY=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Package
GITHUB_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
NPM_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# DB
DATABASE_URL=postgres://user:password@localhost:5432/mydb

```

Infostealer はこれらを片っ端から摂取し、奪える権限を試していく。

開発者が少ないサービスでは、誰か一人から奪えれば、ほぼすべての操作が可能なくらい権限が付いていることも少なくない。

それでも開発者は、自分がこのファイルを外に出しさえしなければ、サービスは安全だと過信して運用している。

自分が騙されるとは思ってない証拠だ。

人間が「 Infostealer に絶対に感染しないように気をつける」のは、緩和策ではあるが、対策ではない。

誰かは絶対に感染する。という前提を置き、その上で「感染しても大丈夫」である状態に持っていくのが理想だ。


## クレデンシャルの隠匿

1Password の件も GitHub CLI のクレデンシャルが盗まれたのが、次の突破口だった。

Infostealer への対策は「盗めるものを無くしておく」となる。

例えば、パスワードをパスワードマネージャに隠すように、クレデンシャルもパスワードマネージャに隠すことができる。

1Password であれば、こうしたクレデンシャルを登録し、パス名に書き換えることができる。

```
# Cloud
AWS_ACCESS_KEY_ID=op://Dev/MyApp/AWS/access_key_id
AWS_SECRET_ACCESS_KEY=op://Dev/MyApp/AWS/secret_access_key
CLOUDFLARE_API_TOKEN=op://Dev/MyApp/Cloudflare/api_token

# AI
OPENAI_API_KEY=op://Dev/MyApp/AI/openai_api_key
ANTHROPIC_API_KEY=op://Dev/MyApp/AI/anthropic_api_key

# SaaS
STRIPE_SECRET_KEY=op://Dev/MyApp/SaaS/stripe_secret_key
SLACK_BOT_TOKEN=op://Dev/MyApp/SaaS/slack_bot_token
SENDGRID_API_KEY=op://Dev/MyApp/SaaS/sendgrid_api_key

# Package
GITHUB_TOKEN=op://Dev/MyApp/Package/github_token
NPM_TOKEN=op://Dev/MyApp/Package/npm_token

# DB
DATABASE_URL=op://Dev/MyApp/DB/database_url
```

実行を op コマンド経由にすれば、Mac なら TouchID で許可したときだけ値を Vault から取り出し、埋め込むことができる。

```sh

$ op run --env-file="./.env" -- npm start
```

これなら、`.env` を盗まれても問題ない。

これを start コマンドに隠し、1Password の Vault を共有すれば、チームメンバーはローカルに平文クレデンシャルを置かずに開発ができる。

いちいちこれをやるのが面倒な場合、1Password では `.env` そのものを隠し、Named Pipe 経由で値を渡す方法も、ベータだがある。

- Introducing new .env file support in 1Password environments | 1Password
  - [https\://1password.com/blog/1password-environments-env-files-public-beta](https://1password.com/blog/1password-environments-env-files-public-beta)

1Password 以外にも、Bitwarden や Mac の `security` コマンド、AWS や GCP の Secret Manager 機能など、選択肢はたくさんある。

正直、今の時点で、なんらかの方法でクレデンシャルを隠匿してないチームは、かなり不味いと思ったほうが良い。


## 開発環境の分離

npm パッケージが侵害され、インストールしたら Infostealer に感染したという脆弱性が、去年から今年にかけて頻発した。

Nx, Chalk, Axios, Tanstak.. 依存されることが多いほど、攻撃は広がる。

これがサプライチェーン攻撃であり、対策として npm の lifecycle script がデフォルトで無効になったり、cool down 期間を儲けるために minimum release age を設定するといった受けての対策がなされてきた。

しかし、パッケージマネージャは npm だけではない。npm だけが対策されても、全体として脅威が無くなったわけではないのだ。

npm が最も使われ、攻撃拡散の効率が高いため狙われているが、gem, pypi, brew, cargo, aqua など数多ある他のパッケージマネージャが狙われない保証はない。

開発者は、同じ Mac 上で複数の開発を並行して行うことが多く、その端末でいわゆる通常業務も行う。

個々のプロジェクトがどんなに注意を払っても、雑に管理された PoC プロジェクトが起点になれば、元も子もない。

対策の一つとして、開発環境の分離が考えられる。

簡単に言えば、プロジェクトごとに VM を用意し、その中で開発を行うのだ。

Docker Desktop や Dev Container 、その他最近かなり選択肢が増えた Sandbox ツールや、リモートの VPS 相当を用意し、その中で開発を行う。

あるリポジトリが何かに感染しても、隣のリポジトリまで巻き込むことは防げる。

また、「開発環境」と「業務環境」が分離されていれば、開発では必要のない社内システムへのアクセスや、3D フォルダ内の機密を抜かれる可能性は減らせる。

と、これが理想ではあるのだが、問題もある。

例えばホスト端末に入れた 1Password アプリなら、Touch ID で Approve できる。しかし、それは VM の中までは届かない。

VM の中では毎回 Master Password を入れる必要があり、やってられない。

そこで Service Account という、指定したクレデンシャルのみを取り出せるエイリアスのようなクレデンシャルを発行し、それを使うことになる。

一元管理してローテーションなどもできるため、直接クレデンシャルを入れるよりはマシだが、ここはもう少しなんとかなって欲しいところではある。


## 権限の最小化

特に最近は GitHub のトークンが盗めれば、だいたいなんでもできてしまうことが多い。

コードのホストだけではなく、Action への連携などで、ビルドやリリースまで自動化され集約された弊害とも言える。

1Password の件も、GitHub CLI を使って


## ネットワーク環境の分離

感染した端末は、攻撃者が狙うネットワークへの踏み台として機能する。