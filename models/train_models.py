"""
BF2 Digital Twin - Model Training Pipeline
Trains models to predict Production and Fuel Rate from raw material quality + controllable parameters.
Exports trained models and feature importance for the optimization engine.
"""

import pandas as pd
import numpy as np
import json
import pickle
from pathlib import Path
from sklearn.model_selection import cross_val_score, TimeSeriesSplit
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import Ridge
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error, r2_score, mean_squared_error
from xgboost import XGBRegressor

# ── Load Data ──────────────────────────────────────────────────────────────────
DATA_DIR = Path(__file__).parent.parent / "Data"
MODEL_DIR = Path(__file__).parent

df = pd.read_excel(DATA_DIR / "BF2_Master_Analysis_Data.xlsx", sheet_name="Master_Clean_310Days")
print(f"Loaded {len(df)} clean operating days")
print(f"Date range: {df['Date'].min()} to {df['Date'].max()}")

# ── Define Feature Groups ─────────────────────────────────────────────────────

# Leading indicators (raw material quality - cannot be changed by operator)
LEADING_FEATURES = [
    'Sinter Fe(T) %', 'Sinter SiO₂ %', 'Sinter Al₂O₃ %',
    'Sinter Basicity (B2)', 'Sinter MPS (mm)',
    'JSPL Coke ASH %', 'JSPL Coke FC %', 'JSPL Coke MPS (mm)', 'JSPL Coke Moisture %',
    'Purc. Coke ASH %', 'Purc. Coke FC %', 'Purc. Coke MPS (mm)', 'Purc. Coke Moisture %',
    'Pellet Fe(T) %', 'Pellet SiO₂ %', 'Pellet Al₂O₃ %', 'Pellet MPS (mm)', 'Pellet Moisture %',
    'Iron Ore Fe(T) %', 'Iron Ore SiO₂ %', 'Iron Ore Al₂O₃ %',
    'Coke M40', 'Coke M10', 'Coke CSR', 'Coke CRI',
]

# Controllable parameters (operator can adjust these)
CONTROLLABLE_FEATURES = [
    'Iron Ore %', 'Sinter %', 'Pellet %',
    'Wind Volume (Nm³/min)',
    'PCI Rate (kg/thm)',
]

ALL_FEATURES = LEADING_FEATURES + CONTROLLABLE_FEATURES

# Targets
TARGETS = {
    'production': 'Production (MT/day)',
    'fuel_rate': 'Fuel Rate (kg/thm)',
    'coke_rate': 'Coke Rate (kg/thm)',
}

# ── Prepare Data ──────────────────────────────────────────────────────────────

# Fill missing values with column medians (conservative approach)
df_model = df[['Date'] + ALL_FEATURES + list(TARGETS.values())].copy()
df_model = df_model.sort_values('Date').reset_index(drop=True)

# Count missing before filling
print("\n── Missing Values ──")
missing = df_model[ALL_FEATURES].isnull().sum()
print(missing[missing > 0])

# Fill with median
df_model[ALL_FEATURES] = df_model[ALL_FEATURES].fillna(df_model[ALL_FEATURES].median())

X = df_model[ALL_FEATURES]
print(f"\nFeature matrix: {X.shape}")

# ── Correlation Analysis ──────────────────────────────────────────────────────
print("\n── Correlation with Production ──")
prod_corr = X.corrwith(df_model[TARGETS['production']]).sort_values()
print(prod_corr.to_string())

print("\n── Correlation with Fuel Rate ──")
fuel_corr = X.corrwith(df_model[TARGETS['fuel_rate']]).sort_values()
print(fuel_corr.to_string())

# ── Train Models ──────────────────────────────────────────────────────────────

# Time-series aware cross-validation (respects temporal order)
tscv = TimeSeriesSplit(n_splits=5)

results = {}

for target_name, target_col in TARGETS.items():
    print(f"\n{'='*60}")
    print(f"Training models for: {target_name} ({target_col})")
    print(f"{'='*60}")

    y = df_model[target_col]

    models = {
        'ridge': Ridge(alpha=10.0),
        'random_forest': RandomForestRegressor(
            n_estimators=200, max_depth=8, min_samples_leaf=5,
            random_state=42, n_jobs=-1
        ),
        'gradient_boosting': GradientBoostingRegressor(
            n_estimators=200, max_depth=5, learning_rate=0.05,
            min_samples_leaf=5, subsample=0.8, random_state=42
        ),
        'xgboost': XGBRegressor(
            n_estimators=200, max_depth=5, learning_rate=0.05,
            min_child_weight=5, subsample=0.8, colsample_bytree=0.8,
            random_state=42, verbosity=0
        ),
    }

    best_model_name = None
    best_score = -np.inf

    for name, model in models.items():
        # Scale features for Ridge
        if name == 'ridge':
            scaler = StandardScaler()
            X_scaled = scaler.fit_transform(X)
            scores = cross_val_score(model, X_scaled, y, cv=tscv, scoring='r2')
        else:
            scores = cross_val_score(model, X, y, cv=tscv, scoring='r2')

        mae_scores = -cross_val_score(model, X, y, cv=tscv, scoring='neg_mean_absolute_error')

        print(f"\n  {name}:")
        print(f"    R2:  {scores.mean():.4f} (+/- {scores.std():.4f})")
        print(f"    MAE: {mae_scores.mean():.1f} (+/- {mae_scores.std():.1f})")

        if scores.mean() > best_score:
            best_score = scores.mean()
            best_model_name = name

    print(f"\n  >> Best model: {best_model_name} (R2={best_score:.4f})")

    # Train final model on all data
    best_model = models[best_model_name]
    best_model.fit(X, y)

    # Get feature importance
    if hasattr(best_model, 'feature_importances_'):
        importances = dict(zip(ALL_FEATURES, best_model.feature_importances_.tolist()))
    else:
        importances = dict(zip(ALL_FEATURES, np.abs(best_model.coef_).tolist()))

    # Sort by importance
    importances = dict(sorted(importances.items(), key=lambda x: x[1], reverse=True))

    # In-sample metrics
    y_pred = best_model.predict(X)
    r2 = r2_score(y, y_pred)
    mae = mean_absolute_error(y, y_pred)
    rmse = np.sqrt(mean_squared_error(y, y_pred))

    print(f"\n  Final model in-sample metrics:")
    print(f"    R2:   {r2:.4f}")
    print(f"    MAE:  {mae:.1f}")
    print(f"    RMSE: {rmse:.1f}")
    print(f"    Mean: {y.mean():.1f}, Std: {y.std():.1f}")
    print(f"    MAPE: {(mae/y.mean()*100):.2f}%")

    print(f"\n  Top 10 features:")
    for i, (feat, imp) in enumerate(list(importances.items())[:10]):
        print(f"    {i+1}. {feat}: {imp:.4f}")

    # Save model
    model_path = MODEL_DIR / f"{target_name}_model.pkl"
    with open(model_path, 'wb') as f:
        pickle.dump(best_model, f)
    print(f"\n  Saved model to {model_path}")

    results[target_name] = {
        'model_type': best_model_name,
        'cv_r2': float(best_score),
        'in_sample_r2': float(r2),
        'mae': float(mae),
        'rmse': float(rmse),
        'mape': float(mae / y.mean() * 100),
        'feature_importance': {k: round(v, 6) for k, v in importances.items()},
        'target_stats': {
            'mean': float(y.mean()),
            'std': float(y.std()),
            'min': float(y.min()),
            'max': float(y.max()),
        }
    }

# ── Save Feature Metadata ────────────────────────────────────────────────────

feature_metadata = {
    'leading_features': LEADING_FEATURES,
    'controllable_features': CONTROLLABLE_FEATURES,
    'all_features': ALL_FEATURES,
    'feature_stats': {},
}

for feat in ALL_FEATURES:
    col = df_model[feat]
    feature_metadata['feature_stats'][feat] = {
        'mean': float(col.mean()),
        'std': float(col.std()),
        'min': float(col.min()),
        'max': float(col.max()),
        'q25': float(col.quantile(0.25)),
        'q75': float(col.quantile(0.75)),
        'is_controllable': feat in CONTROLLABLE_FEATURES,
    }

# ── Save Results ──────────────────────────────────────────────────────────────

output = {
    'model_results': results,
    'feature_metadata': feature_metadata,
    'data_info': {
        'n_samples': len(df_model),
        'date_range': [str(df_model['Date'].min()), str(df_model['Date'].max())],
    }
}

with open(MODEL_DIR / 'model_results.json', 'w') as f:
    json.dump(output, f, indent=2)

print(f"\n{'='*60}")
print("All models trained and saved!")
print(f"Results written to {MODEL_DIR / 'model_results.json'}")
print(f"{'='*60}")
