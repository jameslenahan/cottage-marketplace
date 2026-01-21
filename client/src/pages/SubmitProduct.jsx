import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Select } from '../components/ui';
import { useApi } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';
import './SubmitProduct.css';

const STEPS = [
  { id: 1, title: 'Basic Info', description: 'Product name, category, price' },
  { id: 2, title: 'Details', description: 'Industry-specific information' },
  { id: 3, title: 'Validation', description: 'AI compliance check' },
  { id: 4, title: 'Complete', description: 'Review and publish' },
];

function SubmitProduct() {
  const navigate = useNavigate();
  const { get, post, loading } = useApi();
  const { isAuthenticated, isSeller, user } = useAuth();

  const [step, setStep] = useState(1);
  const [industries, setIndustries] = useState([]);
  const [categories, setCategories] = useState([]);
  const [validation, setValidation] = useState(null);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    category: '',
    description: '',
    price: '',
    // Food-specific
    ingredients: '',
    allergens: [],
    netWeight: '',
    netWeightUnit: 'oz',
    // Candle-specific
    waxType: '',
    wickType: '',
    containerType: '',
    fragranced: true,
    burnTime: '',
    // General
    localPickup: true,
    delivery: false,
    madeToOrder: false,
  });

  // Redirect if not seller
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login?redirect=/submit');
    } else if (!isSeller) {
      navigate('/register?seller=true');
    }
  }, [isAuthenticated, isSeller, navigate]);

  // Fetch industries
  useEffect(() => {
    const fetchIndustries = async () => {
      try {
        const data = await get('/compliance/industries');
        setIndustries(data.industries || []);
      } catch (err) {
        console.error('Failed to fetch industries:', err);
      }
    };
    fetchIndustries();
  }, [get]);

  // Fetch categories when industry changes
  useEffect(() => {
    if (formData.industry) {
      const fetchCategories = async () => {
        try {
          const data = await get(`/compliance/industries/${formData.industry}/categories`);
          setCategories(data.categories || []);
        } catch (err) {
          console.error('Failed to fetch categories:', err);
        }
      };
      fetchCategories();
    }
  }, [formData.industry, get]);

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setError('');
  };

  const handleNext = async () => {
    if (step === 1) {
      if (!formData.name || !formData.industry || !formData.price) {
        setError('Please fill in all required fields');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      // Run validation
      setStep(3);
      await runValidation();
    } else if (step === 3) {
      if (!validation) {
        // Validation hasn't completed or failed - try again
        setError('');
        await runValidation();
      } else if (validation.decision === 'APPROVED' || validation.decision === 'NEEDS_CHANGES') {
        // Allow submission for APPROVED and NEEDS_CHANGES (will go to manual review)
        await submitProduct();
      } else if (validation.decision === 'REJECTED') {
        setError('This product cannot be submitted. Please review the required changes.');
      }
    }
  };

  const runValidation = async () => {
    setError('');
    try {
      const details = buildDetails();
      const result = await post('/compliance/validate', {
        industry: formData.industry,
        jurisdiction: user?.state || 'CT',
        product: {
          name: formData.name,
          category: formData.category,
          description: formData.description,
          price: parseFloat(formData.price),
          details,
        },
      });
      if (result.validation) {
        setValidation(result.validation);
      } else if (result.error) {
        setError(result.error);
      }
    } catch (err) {
      console.error('Validation error:', err);
      setError('Validation failed. Please try again.');
    }
  };

  const buildDetails = () => {
    const details = {};

    if (formData.industry === 'food') {
      details.ingredients = formData.ingredients.split(',').map((i) => i.trim()).filter(Boolean);
      details.allergens = formData.allergens;
      details.netWeight = parseFloat(formData.netWeight) || 0;
      details.netWeightUnit = formData.netWeightUnit;
    } else if (formData.industry === 'candles') {
      details.waxType = formData.waxType;
      details.wickType = formData.wickType;
      details.containerType = formData.containerType;
      details.fragranced = formData.fragranced;
      details.burnTime = parseInt(formData.burnTime) || 0;
    }

    return details;
  };

  const submitProduct = async () => {
    try {
      const details = buildDetails();
      const result = await post('/products/submit', {
        name: formData.name,
        industry: formData.industry,
        category: formData.category,
        description: formData.description,
        price: parseFloat(formData.price),
        details,
        localPickup: formData.localPickup,
        delivery: formData.delivery,
        madeToOrder: formData.madeToOrder,
        images: [],
      });

      if (result.success) {
        setStep(4);
      }
    } catch (err) {
      setError('Failed to submit product. Please try again.');
    }
  };

  const allergenOptions = [
    { value: 'milk', label: 'Milk' },
    { value: 'eggs', label: 'Eggs' },
    { value: 'wheat', label: 'Wheat' },
    { value: 'peanuts', label: 'Peanuts' },
    { value: 'tree_nuts', label: 'Tree Nuts' },
    { value: 'soy', label: 'Soy' },
    { value: 'fish', label: 'Fish' },
    { value: 'shellfish', label: 'Shellfish' },
    { value: 'sesame', label: 'Sesame' },
  ];

  return (
    <div className="submit-product page">
      <div className="container">
        <div className="submit-header">
          <h1>List a Product</h1>
          <p>Get your product validated and start selling to local customers.</p>
        </div>

        {/* Progress */}
        <div className="progress-steps">
          {STEPS.map((s) => (
            <div
              key={s.id}
              className={`progress-step ${step >= s.id ? 'active' : ''} ${step === s.id ? 'current' : ''}`}
            >
              <div className="step-indicator">{s.id}</div>
              <div className="step-info">
                <span className="step-title">{s.title}</span>
                <span className="step-desc">{s.description}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="submit-form card">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="form-step">
              <h2>Basic Information</h2>

              <Input
                label="Product Name"
                name="name"
                value={formData.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g., Maple Walnut Cookies"
                required
              />

              <Select
                label="Industry"
                name="industry"
                value={formData.industry}
                onChange={(e) => updateField('industry', e.target.value)}
                options={industries.map((i) => ({ value: i.id, label: `${i.icon} ${i.name}` }))}
                placeholder="Select an industry"
                required
              />

              {categories.length > 0 && (
                <Select
                  label="Category"
                  name="category"
                  value={formData.category}
                  onChange={(e) => updateField('category', e.target.value)}
                  options={categories.map((c) => ({ value: c.id, label: c.name }))}
                  placeholder="Select a category"
                />
              )}

              <Input
                label="Price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={(e) => updateField('price', e.target.value)}
                placeholder="0.00"
                required
              />

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  name="description"
                  value={formData.description}
                  onChange={(e) => updateField('description', e.target.value)}
                  placeholder="Describe your product..."
                  rows={4}
                />
              </div>
            </div>
          )}

          {/* Step 2: Industry Details */}
          {step === 2 && (
            <div className="form-step">
              <h2>Product Details</h2>

              {formData.industry === 'food' && (
                <>
                  <div className="form-group">
                    <label className="form-label">Ingredients (comma-separated)</label>
                    <textarea
                      className="form-textarea"
                      value={formData.ingredients}
                      onChange={(e) => updateField('ingredients', e.target.value)}
                      placeholder="flour, butter, sugar, eggs, vanilla..."
                      rows={3}
                    />
                    <p className="form-helper">List all ingredients in descending order by weight</p>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Allergens</label>
                    <div className="checkbox-group">
                      {allergenOptions.map((allergen) => (
                        <label key={allergen.value} className="checkbox-label">
                          <input
                            type="checkbox"
                            checked={formData.allergens.includes(allergen.value)}
                            onChange={(e) => {
                              const newAllergens = e.target.checked
                                ? [...formData.allergens, allergen.value]
                                : formData.allergens.filter((a) => a !== allergen.value);
                              updateField('allergens', newAllergens);
                            }}
                          />
                          {allergen.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="form-row">
                    <Input
                      label="Net Weight"
                      name="netWeight"
                      type="number"
                      min="0"
                      value={formData.netWeight}
                      onChange={(e) => updateField('netWeight', e.target.value)}
                      placeholder="12"
                    />
                    <Select
                      label="Unit"
                      name="netWeightUnit"
                      value={formData.netWeightUnit}
                      onChange={(e) => updateField('netWeightUnit', e.target.value)}
                      options={[
                        { value: 'oz', label: 'oz' },
                        { value: 'lb', label: 'lb' },
                        { value: 'g', label: 'g' },
                        { value: 'kg', label: 'kg' },
                      ]}
                    />
                  </div>
                </>
              )}

              {formData.industry === 'candles' && (
                <>
                  <Select
                    label="Wax Type"
                    name="waxType"
                    value={formData.waxType}
                    onChange={(e) => updateField('waxType', e.target.value)}
                    options={[
                      { value: 'soy', label: 'Soy Wax' },
                      { value: 'paraffin', label: 'Paraffin' },
                      { value: 'coconut', label: 'Coconut Wax' },
                      { value: 'beeswax', label: 'Beeswax' },
                      { value: 'blend', label: 'Blend' },
                    ]}
                    placeholder="Select wax type"
                  />

                  <Select
                    label="Wick Type"
                    name="wickType"
                    value={formData.wickType}
                    onChange={(e) => updateField('wickType', e.target.value)}
                    options={[
                      { value: 'cotton', label: 'Cotton Core' },
                      { value: 'wood', label: 'Wood Wick' },
                      { value: 'hemp', label: 'Hemp Core' },
                      { value: 'paper', label: 'Paper Core' },
                    ]}
                    placeholder="Select wick type"
                  />

                  <Input
                    label="Container Type"
                    name="containerType"
                    value={formData.containerType}
                    onChange={(e) => updateField('containerType', e.target.value)}
                    placeholder="e.g., Glass jar, Tin, Ceramic"
                  />

                  <Input
                    label="Estimated Burn Time (hours)"
                    name="burnTime"
                    type="number"
                    min="0"
                    value={formData.burnTime}
                    onChange={(e) => updateField('burnTime', e.target.value)}
                    placeholder="40"
                  />
                </>
              )}

              {!['food', 'candles'].includes(formData.industry) && (
                <p className="form-helper">
                  Additional details for {formData.industry} products will be collected during review.
                </p>
              )}
            </div>
          )}

          {/* Step 3: Validation */}
          {step === 3 && (
            <div className="form-step">
              <h2>Compliance Validation</h2>

              {loading && (
                <div className="validation-loading">
                  <div className="spinner spinner-lg" />
                  <p>Running AI compliance check...</p>
                </div>
              )}

              {!loading && !validation && !error && (
                <div className="validation-pending">
                  <p>Click "Run Validation" to check your product's compliance.</p>
                </div>
              )}

              {validation && validation.decision && (
                <div className={`validation-result ${validation.decision.toLowerCase()}`}>
                  <div className="validation-header">
                    <span className={`validation-badge ${validation.decision.toLowerCase()}`}>
                      {validation.decision === 'APPROVED' && '✓ Approved'}
                      {validation.decision === 'NEEDS_CHANGES' && '⚠ Needs Changes'}
                      {validation.decision === 'REJECTED' && '✗ Rejected'}
                    </span>
                    {validation.confidence && (
                      <span className="validation-confidence">
                        {Math.round(validation.confidence * 100)}% confidence
                      </span>
                    )}
                  </div>

                  <p className="validation-summary">{validation.summary || 'Validation complete.'}</p>

                  {/* Compliance Checklist */}
                  {validation.compliance && (
                    <div className="compliance-checklist">
                      <h4>Compliance Status:</h4>
                      <ul className="checklist">
                        <li className={validation.compliance.productAllowed ? 'pass' : 'fail'}>
                          {validation.compliance.productAllowed ? '✓' : '✗'} Product Type Allowed
                        </li>
                        <li className={validation.compliance.materialsCompliant ? 'pass' : 'fail'}>
                          {validation.compliance.materialsCompliant ? '✓' : '✗'} Materials/Ingredients
                        </li>
                        <li className={validation.compliance.safetyCompliant ? 'pass' : 'fail'}>
                          {validation.compliance.safetyCompliant ? '✓' : '✗'} Safety Requirements
                        </li>
                        <li className={validation.compliance.disclosuresComplete ? 'pass' : 'fail'}>
                          {validation.compliance.disclosuresComplete ? '✓' : '✗'} Required Disclosures
                        </li>
                      </ul>
                    </div>
                  )}

                  {validation.requiredActions && validation.requiredActions.length > 0 && (
                    <div className="required-actions">
                      <h4>Required Actions:</h4>
                      <ul>
                        {validation.requiredActions.map((action, idx) => (
                          <li key={idx} className={`action-${action.priority}`}>
                            <span className="action-category">{action.category}</span>
                            {action.action}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {validation.generatedDisclosures && (
                    <div className="generated-disclosures">
                      <h4>Generated Label Information:</h4>
                      {validation.generatedDisclosures.ingredientList && (
                        <div className="disclosure-item">
                          <strong>Ingredients:</strong>
                          <p>{validation.generatedDisclosures.ingredientList}</p>
                        </div>
                      )}
                      {validation.generatedDisclosures.allergenStatement && (
                        <div className="disclosure-item allergen">
                          <strong>Allergen Statement:</strong>
                          <p>{validation.generatedDisclosures.allergenStatement}</p>
                        </div>
                      )}
                      {validation.generatedDisclosures.warningLabel && (
                        <div className="disclosure-item warning">
                          <strong>Warning:</strong>
                          <p>{validation.generatedDisclosures.warningLabel}</p>
                        </div>
                      )}
                      {validation.generatedDisclosures.disclaimer && (
                        <div className="disclosure-item disclaimer">
                          <strong>Required Disclaimer:</strong>
                          <p>{validation.generatedDisclosures.disclaimer}</p>
                        </div>
                      )}
                    </div>
                  )}

                  {validation.notes && (
                    <p className="validation-notes">{validation.notes}</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 4: Complete */}
          {step === 4 && (
            <div className="form-step success-step">
              <div className="success-icon">✓</div>
              <h2>Product Submitted!</h2>
              <p>Your product has been submitted and will be available once approved.</p>
              <div className="success-actions">
                <Button variant="primary" onClick={() => navigate('/dashboard')}>
                  Go to Dashboard
                </Button>
                <Button variant="outline" onClick={() => {
                  setStep(1);
                  setFormData({
                    name: '',
                    industry: '',
                    category: '',
                    description: '',
                    price: '',
                    ingredients: '',
                    allergens: [],
                    netWeight: '',
                    netWeightUnit: 'oz',
                    waxType: '',
                    wickType: '',
                    containerType: '',
                    fragranced: true,
                    burnTime: '',
                    localPickup: true,
                    delivery: false,
                    madeToOrder: false,
                  });
                  setValidation(null);
                }}>
                  List Another Product
                </Button>
              </div>
            </div>
          )}

          {/* Error */}
          {error && <p className="form-error">{error}</p>}

          {/* Navigation */}
          {step < 4 && (
            <div className="form-actions">
              {step > 1 && (
                <Button variant="ghost" onClick={() => setStep(step - 1)}>
                  Back
                </Button>
              )}
              <Button
                variant="primary"
                onClick={handleNext}
                loading={loading}
                disabled={step === 3 && validation?.decision === 'REJECTED'}
              >
                {step === 2
                  ? 'Run Validation'
                  : step === 3
                    ? !validation
                      ? 'Run Validation'
                      : validation.decision === 'REJECTED'
                        ? 'Cannot Submit'
                        : validation.decision === 'NEEDS_CHANGES'
                          ? 'Submit for Review'
                          : 'Submit Product'
                    : 'Continue'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SubmitProduct;
