"""
BF2 Digital Twin - Optimized Model Training
Fixes the circularity issue: PCI Rate is part of Fuel Rate, so we predict Coke Rate separately.
Uses feature selection and regularization for better generalization.
"""

import pandas as pd
import numpy as np
import json
import pickle
from pathlib import Path
from sklearn.model_selection import cross_val_score, TimeSeriesSplit
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import Ridge, Lasso
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, r2_score, mean_squared_error
from sklearn.feature_selection import mutual_info_regression
from xgboost import XGBRegressor

DATA_DIR = Path(__file__).parent.parent / "Data"
MODEL_DIR = Path(__file__).parent

df = pd.read_excel(DATA_DIR / "BF2_Master_Analysis_Data.xlsx", sheet_name="Master_Clean_310Days")
df = df.sort_values('Date').reset_index(drop=True)

# ── Feature Groups ────────────────────────────────────────────────────────────

# Raw material quality features (not controllable by operator)
RM_FEATURES = [
    'Sinter Fe(T) %', 'Sinter SiO₂ %', 'Sinter Al₂O₃ %',
    'Sinter Basicity (B2)', 'Sinter MPS (mm)',
    'JSPL Coke ASH %', 'JSPL Coke FC %', 'JSPL Coke Moisture %',
    'Coke M40', 'Coke M10', 'Coke CSR', 'Coke CRI',
    'Pellet Fe(T) %', 'Pellet SiO₂ %', 'Pellet Al₂O₃ %',
    'Pellet MPS (mm)', 'Pellet Moisture %',
    'Iron Ore Fe(T) %', 'Iron Ore SiO₂ %', 'Iron Ore Al₂O₃ %',
]

# Controllable by operator
CONTROL_FEATURES = [
    'Iron Ore %', 'Sinter %', 'Pellet %',
    'Wind Volume (Nm³/min)',
    'PCI Rate (kg/thm)',
]

ALL_FEATURES = RM_FEATURES + CONTROL_FEATURES

# Fill missing with median
for col in ALL_FEATURES:
    df[col] = df[col].fillna(df[col].median())

X = df[ALL_FEATURES]
scaler = StandardScaler()
X_scaled = pd.DataFrame(scaler.fit_transform(X), columns=ALL_FEATURES)

# ── Model 1: Production Prediction ───────────────────────────────────────────
print("=" * 70)
print("MODEL 1: Production (MT/day)")
print("=" * 70)

y_prod = df['Production (MT/day)']
tscv = TimeSeriesSplit(n_splits=5)

# Try multiple models
models_prod = {
    'ridge': Ridge(alpha=50.0),
    'gb_conservative': GradientBoostingRegressor(
        n_estimators=100, max_depth=3, learning_rate=0.05,
        min_samples_leaf=10, subsample=0.7, random_state=42
    ),
    'xgb_conservative': XGBRegressor(
        n_estimators=100, max_depth=3, learning_rate=0.05,
        min_child_weight=10, subsample=0.7, colsample_bytree=0.7,
        reg_alpha=1.0, reg_lambda=5.0, random_state=42, verbosity=0
    ),
}

best_name, best_cv_r2 = None, -np.inf
for name, model in models_prod.items():
    if name == 'ridge':
        scores = cross_val_score(model, X_scaled, y_prod, cv=tscv, scoring='r2')
    else:
        scores = cross_val_score(model, X, y_prod, cv=tscv, scoring='r2')
    mae_scores = -cross_val_score(model, X, y_prod, cv=tscv, scoring='neg_mean_absolute_error')
    print(f"  {name}: R2={scores.mean():.4f}(+/-{scores.std():.4f}), MAE={mae_scores.mean():.0f}")
    if scores.mean() > best_cv_r2:
        best_cv_r2 = scores.mean()
        best_name = name

print(f"\n  Best: {best_name} (CV R2={best_cv_r2:.4f})")
prod_model = models_prod[best_name]
prod_model.fit(X, y_prod)

y_pred = prod_model.predict(X)
prod_r2 = r2_score(y_prod, y_pred)
prod_mae = mean_absolute_error(y_prod, y_pred)
print(f"  In-sample: R2={prod_r2:.4f}, MAE={prod_mae:.0f} MT/day")

# Feature importance
if hasattr(prod_model, 'feature_importances_'):
    prod_imp = dict(zip(ALL_FEATURES, prod_model.feature_importances_.tolist()))
else:
    prod_imp = dict(zip(ALL_FEATURES, np.abs(prod_model.coef_).tolist()))
prod_imp = dict(sorted(prod_imp.items(), key=lambda x: x[1], reverse=True))
print("\n  Top features:")
for i, (k, v) in enumerate(list(prod_imp.items())[:8]):
    print(f"    {i+1}. {k}: {v:.4f}")

# ── Model 2: Coke Rate Prediction ────────────────────────────────────────────
# This is the key model. Fuel Rate = Coke Rate + PCI Rate.
# Given a PCI rate, what coke rate will the furnace achieve?
print("\n" + "=" * 70)
print("MODEL 2: Coke Rate (kg/thm) — key for Fuel Rate optimization")
print("=" * 70)

y_coke = df['Coke Rate (kg/thm)']

models_coke = {
    'ridge': Ridge(alpha=50.0),
    'gb_conservative': GradientBoostingRegressor(
        n_estimators=100, max_depth=3, learning_rate=0.05,
        min_samples_leaf=10, subsample=0.7, random_state=42
    ),
    'xgb_conservative': XGBRegressor(
        n_estimators=100, max_depth=3, learning_rate=0.05,
        min_child_weight=10, subsample=0.7, colsample_bytree=0.7,
        reg_alpha=1.0, reg_lambda=5.0, random_state=42, verbosity=0
    ),
}

best_name_c, best_cv_r2_c = None, -np.inf
for name, model in models_coke.items():
    if name == 'ridge':
        scores = cross_val_score(model, X_scaled, y_coke, cv=tscv, scoring='r2')
    else:
        scores = cross_val_score(model, X, y_coke, cv=tscv, scoring='r2')
    mae_scores = -cross_val_score(model, X, y_coke, cv=tscv, scoring='neg_mean_absolute_error')
    print(f"  {name}: R2={scores.mean():.4f}(+/-{scores.std():.4f}), MAE={mae_scores.mean():.1f}")
    if scores.mean() > best_cv_r2_c:
        best_cv_r2_c = scores.mean()
        best_name_c = name

print(f"\n  Best: {best_name_c} (CV R2={best_cv_r2_c:.4f})")
coke_model = models_coke[best_name_c]
coke_model.fit(X, y_coke)

y_pred_c = coke_model.predict(X)
coke_r2 = r2_score(y_coke, y_pred_c)
coke_mae = mean_absolute_error(y_coke, y_pred_c)
print(f"  In-sample: R2={coke_r2:.4f}, MAE={coke_mae:.1f} kg/thm")

if hasattr(coke_model, 'feature_importances_'):
    coke_imp = dict(zip(ALL_FEATURES, coke_model.feature_importances_.tolist()))
else:
    coke_imp = dict(zip(ALL_FEATURES, np.abs(coke_model.coef_).tolist()))
coke_imp = dict(sorted(coke_imp.items(), key=lambda x: x[1], reverse=True))
print("\n  Top features:")
for i, (k, v) in enumerate(list(coke_imp.items())[:8]):
    print(f"    {i+1}. {k}: {v:.4f}")

# ── Model 3: Slag Rate Prediction ────────────────────────────────────────────
print("\n" + "=" * 70)
print("MODEL 3: Slag Rate (kg/thm)")
print("=" * 70)

y_slag = df['Slag Rate (kg/thm)']

slag_model = GradientBoostingRegressor(
    n_estimators=100, max_depth=3, learning_rate=0.05,
    min_samples_leaf=10, subsample=0.7, random_state=42
)
scores = cross_val_score(slag_model, X, y_slag, cv=tscv, scoring='r2')
print(f"  GB: R2={scores.mean():.4f}(+/-{scores.std():.4f})")
slag_model.fit(X, y_slag)
y_pred_s = slag_model.predict(X)
print(f"  In-sample: R2={r2_score(y_slag, y_pred_s):.4f}, MAE={mean_absolute_error(y_slag, y_pred_s):.1f}")

# ── Save All Models & Metadata ───────────────────────────────────────────────

with open(MODEL_DIR / 'production_model.pkl', 'wb') as f:
    pickle.dump(prod_model, f)
with open(MODEL_DIR / 'coke_rate_model.pkl', 'wb') as f:
    pickle.dump(coke_model, f)
with open(MODEL_DIR / 'slag_rate_model.pkl', 'wb') as f:
    pickle.dump(slag_model, f)
with open(MODEL_DIR / 'scaler.pkl', 'wb') as f:
    pickle.dump(scaler, f)

# Feature metadata for the app
feature_meta = {
    'rm_features': RM_FEATURES,
    'control_features': CONTROL_FEATURES,
    'all_features': ALL_FEATURES,
    'feature_stats': {},
    'controllable_ranges': {
        'Iron Ore %': {'min': 0, 'max': 20, 'step': 0.5, 'default': 7.5},
        'Sinter %': {'min': 50, 'max': 66, 'step': 0.5, 'default': 59.6},
        'Pellet %': {'min': 19, 'max': 43, 'step': 0.5, 'default': 32.5},
        'Wind Volume (Nm³/min)': {'min': 2400, 'max': 3000, 'step': 10, 'default': 2783},
        'PCI Rate (kg/thm)': {'min': 100, 'max': 215, 'step': 1, 'default': 179},
    },
}

for feat in ALL_FEATURES:
    col = df[feat]
    feature_meta['feature_stats'][feat] = {
        'mean': round(float(col.mean()), 4),
        'std': round(float(col.std()), 4),
        'min': round(float(col.min()), 4),
        'max': round(float(col.max()), 4),
        'p5': round(float(col.quantile(0.05)), 4),
        'p95': round(float(col.quantile(0.95)), 4),
    }

model_info = {
    'production': {
        'model_type': best_name,
        'cv_r2': round(best_cv_r2, 4),
        'in_sample_r2': round(prod_r2, 4),
        'mae': round(prod_mae, 1),
        'target_mean': round(float(y_prod.mean()), 1),
        'target_std': round(float(y_prod.std()), 1),
        'feature_importance': {k: round(v, 6) for k, v in prod_imp.items()},
    },
    'coke_rate': {
        'model_type': best_name_c,
        'cv_r2': round(best_cv_r2_c, 4),
        'in_sample_r2': round(coke_r2, 4),
        'mae': round(coke_mae, 1),
        'target_mean': round(float(y_coke.mean()), 1),
        'target_std': round(float(y_coke.std()), 1),
        'feature_importance': {k: round(v, 6) for k, v in coke_imp.items()},
    },
    'feature_metadata': feature_meta,
    'historical_data': {
        'dates': [str(d.date()) for d in df['Date']],
        'production': df['Production (MT/day)'].tolist(),
        'fuel_rate': df['Fuel Rate (kg/thm)'].tolist(),
        'coke_rate': df['Coke Rate (kg/thm)'].tolist(),
        'pci_rate': df['PCI Rate (kg/thm)'].tolist(),
        'slag_rate': df['Slag Rate (kg/thm)'].tolist(),
        'wind_volume': df['Wind Volume (Nm³/min)'].tolist(),
    },
}

with open(MODEL_DIR / 'model_info.json', 'w') as f:
    json.dump(model_info, f, indent=2)

print(f"\nAll models and metadata saved to {MODEL_DIR}")
print("Done!")
