export interface CodeSnippet {
  id: string;
  group: string;
  title: string;
  cell: number;
  language?: "python";
  purpose: string;
  input: string;
  operation: string;
  output: string;
  connection: string;
  code: string;
}

export const codeSnippets: CodeSnippet[] = [
  {
    id: "dataset-load",
    group: "Dataset",
    title: "Load the verified dataset arrays",
    cell: 6,
    purpose:
      "Load images, labels and the three index files from the prepared subset.",
    input: "images.npy, labels.npy, train_idx.npy, val_idx.npy, test_idx.npy",
    operation:
      "NumPy loads the arrays; the cell prints label IDs and split sizes.",
    output: "13,318 labels; TRAIN 11,536; VAL 1,282; TEST 500.",
    connection:
      "Supplies every later stage. Absolute environment paths are generalized here.",
    code: `images = np.load(os.path.join(DATA_DIR, "images.npy"))
labels = np.load(os.path.join(DATA_DIR, "labels.npy"))

train_idx = np.load(os.path.join(DATA_DIR, "train_idx.npy"))
val_idx = np.load(os.path.join(DATA_DIR, "val_idx.npy"))
test_idx = np.load(os.path.join(DATA_DIR, "test_idx.npy"))

print("Labels:", labels.shape)
print("Classes:", np.unique(labels))
print("TRAIN:", len(train_idx))
print("VAL:", len(val_idx))
print("TEST:", len(test_idx))`,
  },
  {
    id: "dataset-checks",
    group: "Dataset",
    title: "Verify shape, dtype and disjoint splits",
    cell: 7,
    purpose: "Fail early if the dataset does not match the agreed protocol.",
    input: "Image array, labels and three split-index arrays.",
    operation:
      "Assert RGB shape, uint8 dtype, ten classes, exact sizes, pairwise disjointness and full coverage.",
    output: "“ALL BASIC CHECKS PASSED!” in the recorded execution.",
    connection: "Prevents silent corruption before expensive VAE training.",
    code: `assert images.shape[1:] == (64, 64, 3)
assert len(images) == len(labels)
assert images.dtype == np.uint8
assert len(np.unique(labels)) == 10

assert len(train_idx) == 11536
assert len(val_idx) == 1282
assert len(test_idx) == 500

assert len(set(train_idx) & set(val_idx)) == 0
assert len(set(train_idx) & set(test_idx)) == 0
assert len(set(val_idx) & set(test_idx)) == 0

assert len(np.unique(np.concatenate([
    train_idx, val_idx, test_idx
]))) == len(images)`,
  },
  {
    id: "tensor-conversion",
    group: "Preprocessing",
    title: "NHWC uint8 → NCHW float32",
    cell: 4,
    purpose:
      "Convert image batches into the exact tensor format expected by PyTorch convolutions.",
    input: "x_uint8 with shape (N, 64, 64, 3), dtype uint8.",
    operation: "Permute channel order, cast to float32 and divide by 255.",
    output: "Tensor with shape (N, 3, 64, 64), values in [0, 1].",
    connection:
      "Used by VAE training, evaluation, latent extraction and image classifiers.",
    code: `def to_tensor(x_uint8):
    return x_uint8.permute(0, 3, 1, 2).float() / 255.0`,
  },
  {
    id: "augmentation",
    group: "Preprocessing",
    title: "Independent horizontal flip augmentation",
    cell: 5,
    purpose: "Augment each TRAIN image without changing its class.",
    input: "A uint8 batch on the selected device.",
    operation:
      "Draw one Bernoulli flip decision per image; reverse the width axis where selected.",
    output: "An augmented uint8 batch with unchanged shape.",
    connection:
      "Applied before to_tensor in the VAE loop; image classifiers use the same rule.",
    code: `batch_idx = perm[i * BATCH:(i + 1) * BATCH]
batch_img = train_x[batch_idx]
flip = torch.rand(len(batch_img), device=device) < 0.5
batch_img = torch.where(
    flip[:, None, None, None],
    batch_img.flip(2),
    batch_img
)

x = to_tensor(batch_img)`,
  },
  {
    id: "resblock",
    group: "Architecture",
    title: "Residual convolutional block",
    cell: 4,
    purpose:
      "Preserve spatial detail and improve gradient flow at each encoder/decoder scale.",
    input: "Feature map (N, C, H, W).",
    operation:
      "Two 3×3 convolutions with BatchNorm and LeakyReLU, then add the input.",
    output: "Feature map with the same shape.",
    connection:
      "Used four times in the encoder and three times in the decoder.",
    code: `class ResBlock(nn.Module):
    def __init__(self, channels):
        super().__init__()
        self.conv = nn.Sequential(
            nn.Conv2d(channels, channels, 3, 1, 1),
            nn.BatchNorm2d(channels),
            nn.LeakyReLU(0.2, inplace=True),
            nn.Conv2d(channels, channels, 3, 1, 1),
            nn.BatchNorm2d(channels)
        )
        self.act = nn.LeakyReLU(0.2, inplace=True)

    def forward(self, x):
        return self.act(x + self.conv(x))`,
  },
  {
    id: "encoder",
    group: "Architecture",
    title: "Encoder and posterior heads",
    cell: 4,
    purpose:
      "Compress a 64×64 RGB image into a diagonal Gaussian latent distribution.",
    input: "Image tensor (N, 3, 64, 64).",
    operation:
      "Four Conv-BN-LeakyReLU-ResBlock stages halve spatial size; flatten to 8,192 features.",
    output: "μ and log-variance, each (N, latent_dim).",
    connection: "The classifier phase reuses encoder and fc_mu as EncoderMu.",
    code: `c = [3, 64, 128, 256, 512]
encoder_layers = []
for i in range(4):
    encoder_layers.append(nn.Conv2d(c[i], c[i + 1], 4, 2, 1))
    encoder_layers.append(nn.BatchNorm2d(c[i + 1]))
    encoder_layers.append(nn.LeakyReLU(0.2, inplace=True))
    encoder_layers.append(ResBlock(c[i + 1]))

self.encoder = nn.Sequential(*encoder_layers, nn.Flatten())
self.fc_mu = nn.Linear(512 * 4 * 4, latent_dim)
self.fc_logvar = nn.Linear(512 * 4 * 4, latent_dim)

def encode(self, x):
    h = self.encoder(x)
    mu = self.fc_mu(h)
    logvar = self.fc_logvar(h)
    logvar = torch.clamp(logvar, min=-10.0, max=10.0)
    return mu, logvar`,
  },
  {
    id: "reparameterize",
    group: "Architecture",
    title: "Reparameterization trick",
    cell: 4,
    purpose:
      "Draw a posterior sample while preserving gradients with respect to μ and log-variance.",
    input: "Posterior mean μ and log-variance ℓ.",
    operation: "Convert ℓ to σ, draw ε ~ N(0,I), then form μ + σ⊙ε.",
    output: "A differentiable latent sample z.",
    connection:
      "Training decodes z; frozen classification uses deterministic μ instead.",
    code: `def reparameterize(self, mu, logvar):
    return mu + torch.exp(0.5 * logvar) * torch.randn_like(mu)`,
  },
  {
    id: "decoder",
    group: "Architecture",
    title: "Nearest-neighbor decoder",
    cell: 4,
    purpose: "Map a latent vector back to a 64×64 RGB reconstruction.",
    input: "Latent tensor (N, latent_dim).",
    operation:
      "Linear projection, unflatten, three 2× nearest-neighbor upsamples with residual conv blocks, then a final up-conv and sigmoid.",
    output: "Reconstruction (N, 3, 64, 64) in [0, 1].",
    connection: "Used by reconstructions, traversal and interpolation.",
    code: `self.decoder_fc = nn.Linear(latent_dim, 512 * 4 * 4)

decoder_layers = [
    nn.Unflatten(1, (512, 4, 4)),
    nn.LeakyReLU(0.2, inplace=True)
]
for i in (4, 3, 2):
    decoder_layers.append(nn.Upsample(scale_factor=2, mode='nearest'))
    decoder_layers.append(nn.Conv2d(c[i], c[i - 1], 3, 1, 1))
    decoder_layers.append(nn.BatchNorm2d(c[i - 1]))
    decoder_layers.append(nn.LeakyReLU(0.2, inplace=True))
    decoder_layers.append(ResBlock(c[i - 1]))

decoder_layers.append(nn.Upsample(scale_factor=2, mode='nearest'))
decoder_layers.append(nn.Conv2d(64, 3, 3, 1, 1))
decoder_layers.append(nn.Sigmoid())
self.decoder = nn.Sequential(*decoder_layers)`,
  },
  {
    id: "loss",
    group: "Training",
    title: "Summed BCE + β × KL, averaged per image",
    cell: 4,
    purpose: "Implement the exact VAE objective and reduction convention.",
    input: "Reconstruction, target image, μ, log-variance and β.",
    operation:
      "Sum BCE over batch/pixels/channels and KL over batch/latent dimensions, then divide each by batch size.",
    output: "Total loss, reconstruction term and KL term in nats per image.",
    connection:
      "β=1 is the notebook’s negative-ELBO surrogate; validation always reports β=1.",
    code: `def vae_loss(recon, x, mu, logvar, beta):
    n = x.size(0)
    recon_term = F.binary_cross_entropy(
        recon, x, reduction="sum"
    ) / n
    kl_term = -0.5 * torch.sum(
        1 + logvar - mu.pow(2) - logvar.exp()
    ) / n
    return recon_term + beta * kl_term, recon_term, kl_term`,
  },
  {
    id: "warmup",
    group: "Training",
    title: "KL warm-up schedule",
    cell: 5,
    purpose: "Ramp β gently during the first 20% of optimizer steps.",
    input: "Target β, warm-up flag and zero-based step index.",
    operation: "Multiply target β by min(1, step / warmup_steps) when enabled.",
    output: "The β used for the current loss.",
    connection:
      "With 50 epochs × 90 steps, warm-up lasts 900 steps (10 epochs).",
    code: `steps_per_epoch = len(train_x) // BATCH
warmup_steps = int(0.20 * args.epochs * steps_per_epoch)

for epoch in range(start_epoch + 1, args.epochs + 1):
    for i in range(steps_per_epoch):
        step = (epoch - 1) * steps_per_epoch + i
        beta = (
            cfg["beta"] * min(1.0, step / warmup_steps)
            if cfg["warmup"] else cfg["beta"]
        )`,
  },
  {
    id: "optimizer-step",
    group: "Training",
    title: "Backward pass, clipping and optimizer step",
    cell: 5,
    purpose: "Update model parameters using the exact training rule.",
    input: "Computed loss and model parameters.",
    operation:
      "Zero gradients, backpropagate, clip global gradient norm to 1.0, then step Adam.",
    output: "Updated model weights.",
    connection:
      "Followed by per-epoch cosine scheduler advancement and checkpoint saving.",
    code: `optimizer.zero_grad()
loss.backward()
torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
optimizer.step()

# ...after all batches in the epoch:
scheduler.step()`,
  },
  {
    id: "evaluation",
    group: "Training",
    title: "Validation metrics and active units",
    cell: 4,
    purpose: "Compute comparable VAL metrics for all six VAE runs.",
    input: "Trained model and VAL uint8 images.",
    operation:
      "Sample z with fixed RNG seed for BCE/KL; decode μ for MSE; compute variance of μ across VAL.",
    output: "VAL BCE, KL, −ELBO, MSE and active-unit count.",
    connection:
      "Negative ELBO always uses β=1, regardless of the run’s training β.",
    code: `with torch.random.fork_rng(devices=devices):
    torch.manual_seed(0)
    for i in range(0, n, 256):
        x = to_tensor(x_uint8[i:i + 256])
        mu, logvar = model.encode(x)
        recon = model.decode(model.reparameterize(mu, logvar))
        _, bce, kl = vae_loss(recon, x, mu, logvar, 1.0)
        sum_bce += bce.item() * len(x)
        sum_kl += kl.item() * len(x)
        sum_sq += ((model.decode(mu) - x) ** 2).sum().item()
        all_mu.append(mu)

mu_var = all_mu.var(dim=0)
metrics = {
    "val_recon_bce": sum_bce / n,
    "val_kl": sum_kl / n,
    "val_neg_elbo": (sum_bce + sum_kl) / n,
    "val_mse": sum_sq / (n * 3 * 64 * 64),
    "active_units": int((mu_var > 0.01).sum().item())
}`,
  },
  {
    id: "latent-extraction",
    group: "Latent space",
    title: "Extract VAL posterior means",
    cell: 24,
    purpose:
      "Create the feature matrix used by projections and overlap analysis.",
    input: "1,282 VAL images and the selected VAE.",
    operation: "Encode in batches of 256 without gradients and concatenate μ.",
    output: "val_mu with shape (1282, 128).",
    connection:
      "Saved to val_mu.npy; the website includes a compact browser-ready export.",
    code: `means = []
with torch.no_grad():
    for i in range(0, len(val_images), 256):
        batch = torch.from_numpy(val_images[i:i+256]).to(device)
        mu, _ = model.encode(to_tensor(batch))
        means.append(mu.cpu().numpy())
val_mu = np.concatenate(means, axis=0)
mu_var = np.var(val_mu, axis=0, ddof=1)`,
  },
  {
    id: "tsne",
    group: "Latent space",
    title: "Recorded direct t-SNE projection",
    cell: 35,
    purpose: "Project 128-D VAL latent means to two dimensions.",
    input: "val_mu (1282, 128).",
    operation:
      "t-SNE with perplexity 30, PCA initialization, learning_rate auto and seed 42.",
    output: "tsne_points (1282, 2).",
    connection:
      "Cell 38 saves coordinates; those exact coordinates power the interactive map.",
    code: `perplexity = min(30, (len(val_mu) - 1) / 3)
tsne_args = {
    "n_components": 2,
    "perplexity": perplexity,
    "init": "pca",
    "learning_rate": "auto",
    "random_state": 42
}
# max_iter=1000 on versions that expose it
tsne = TSNE(**tsne_args)
tsne_points = tsne.fit_transform(val_mu)`,
  },
  {
    id: "overlap",
    group: "Latent space",
    title: "Quantify latent overlap with cosine k-NN",
    cell: 25,
    purpose:
      "Move beyond visual impression and measure local class separability.",
    input: "VAL latent means and labels.",
    operation:
      "Five-fold cross-validation with 15-neighbor cosine k-NN; silhouette and symmetric confusion counts.",
    output:
      "Accuracy 0.3393 ± 0.0091; silhouette −0.0093; top overlap cocker/Sussex spaniel.",
    connection: "Provides measured evidence for the overlap discussion.",
    code: `knn = KNeighborsClassifier(n_neighbors=15, metric="cosine")
cv_scores = cross_val_score(knn, val_mu, val_labels, cv=5)
sil_score = silhouette_score(val_mu, val_labels, metric="cosine")

preds = cross_val_predict(knn, val_mu, val_labels, cv=5)
cm = confusion_matrix(val_labels, preds)
cm_sym = cm + cm.T
np.fill_diagonal(cm_sym, 0)`,
  },
  {
    id: "traversal",
    group: "Latent space",
    title: "Traverse one latent dimension at a time",
    cell: 43,
    purpose: "Inspect what changes when a single latent coordinate moves.",
    input: "Baseline VAL latent mean and selected dimensions [36, 67].",
    operation:
      "Tile the baseline vector, replace one coordinate with baseline + offset×SD, then decode.",
    output: "Two rows × seven recorded decoder images from −3 to +3 SD.",
    connection:
      "The website plays these recorded frames; it does not claim live checkpoint inference.",
    code: `offsets = np.linspace(-3, 3, 7)
mu_std = np.sqrt(np.maximum(mu_var, 0))

for row, dim in enumerate(selected_dims):
    z_values = np.tile(baseline_z, (len(offsets), 1))
    z_values[:, dim] = (
        baseline_z[dim] + offsets * mu_std[dim]
    )
    generated_images = decode_latents(z_values)`,
  },
  {
    id: "interpolation",
    group: "Latent space",
    title: "Interpolate latent means and decode",
    cell: 47,
    purpose:
      "Create a continuous path between two class endpoints in latent space.",
    input: "z_A and z_B, each with shape (128,).",
    operation: "Compute (1−t)z_A + t z_B for eleven equally spaced t values.",
    output: "z_interpolated with shape (11, 128).",
    connection:
      "Cell 48 decodes these vectors and records the frames used in the interpolation lab.",
    code: `t_values = np.linspace(0, 1, 11)
z_interpolated = np.array([
    (1 - t) * z_a + t * z_b
    for t in t_values
])`,
  },
  {
    id: "label-subset",
    group: "Classification",
    title: "Fixed class-stratified 10% label subset",
    cell: 57,
    purpose: "Give every classifier the same reduced set of TRAIN labels.",
    input: "TRAIN labels, desired fraction and seed.",
    operation:
      "For each class, sample round(frac×class count) positions without replacement using seed 1000+seed.",
    output:
      "Sorted index array; the recorded 10% subset contains 1,154 positions.",
    connection:
      "VAE pretraining still uses all 11,536 TRAIN images; only classifier labels are reduced.",
    code: `def label_subset(frac, seed):
    if frac >= 1.0:
        return np.arange(len(Y["train"]))
    rng = np.random.RandomState(1000 + seed)
    keep = []
    for c in range(NUM_CLASSES):
        pos_c = np.where(Y["train"] == c)[0]
        keep.append(rng.choice(
            pos_c,
            size=max(1, int(round(frac * len(pos_c)))),
            replace=False
        ))
    return np.sort(np.concatenate(keep))`,
  },
  {
    id: "probe",
    group: "Classification",
    title: "Frozen posterior-mean probes",
    cell: 59,
    purpose: "Train linear or one-hidden-layer classifiers on standardized μ.",
    input: "Cached latent means and the labelled TRAIN subset.",
    operation:
      "Fit mean/std on labelled TRAIN features, then train an affine or 128→512→10 head.",
    output: "Trained probe and full image→class network.",
    connection: "The encoder remains frozen; only the head is optimized.",
    code: `def make_probe(kind, train_pos, feats, hidden=MLP_HIDDEN):
    sub = feats["train"][torch.as_tensor(train_pos, device=device)]
    mean, std = sub.mean(0), sub.std(0) + 1e-6
    d = feats["train"].shape[1]
    head = nn.Linear(d, NUM_CLASSES) if kind == "linear" else \\
        nn.Sequential(
            nn.Linear(d, hidden), nn.ReLU(),
            nn.Linear(hidden, NUM_CLASSES)
        )
    return nn.Sequential(Standardize(mean, std), head).to(device)`,
  },
  {
    id: "classifier-build",
    group: "Classification",
    title: "Fine-tuned encoder versus supervised baseline",
    cell: 57,
    purpose:
      "Build two classifiers with identical architecture but different initialization.",
    input: "Method name, chosen hyperparameters, labelled subset and seed.",
    operation:
      "Deep-copy the VAE for fine-tuning or instantiate a fresh VAE for the baseline; attach EncoderMu and a 10-class linear head.",
    output: "Network, feature getter and optimizer parameter groups.",
    connection:
      "Separate encoder/head learning rates are used for fine-tuning.",
    code: `vae = copy.deepcopy(model) if method == "finetuned_encoder" \\
    else VAE(latent_dim=LATENT_DIM)
enc, head = EncoderMu(vae), nn.Linear(LATENT_DIM, NUM_CLASSES)
net = nn.Sequential(enc, head).to(device)
for p in net.parameters():
    p.requires_grad_(True)
groups = [
    {"params": enc.parameters(), "lr": hp["lr_encoder"]},
    {"params": head.parameters(), "lr": hp["lr_head"]}
]`,
  },
  {
    id: "checkpoint-selection",
    group: "Evaluation",
    title: "Select the best TEST confusion matrix by VAL",
    cell: 64,
    purpose: "Respect the rule that TEST is not used for model selection.",
    input: "Run records and saved predictions.",
    operation:
      "Exclude the pretrained reference, choose highest mean VAL macro-F1, then choose that method’s best VAL seed.",
    output: "Supervised baseline, 100% labels, seed 1; TEST acc/F1 0.732.",
    connection:
      "The resulting 10×10 matrix is reproduced as an interactive table.",
    code: `own = runs_df[
    (runs_df.label_fraction == 1.0) &
    (runs_df.method != "pretrained_reference")
]
best_method = own.groupby("method").val_macro_f1.mean().idxmax()
best_run = own[own.method == best_method] \\
    .sort_values("val_macro_f1", ascending=False).iloc[0]

preds = np.load(run_path(
    best_method, 1.0, int(best_run.seed)
) + "_preds.npz")
cm = confusion_matrix(
    Y["test"], preds["test_pred"], labels=range(NUM_CLASSES)
)`,
  },
];

export const codeGroups = [
  "Dataset",
  "Preprocessing",
  "Architecture",
  "Training",
  "Latent space",
  "Classification",
  "Evaluation",
];
