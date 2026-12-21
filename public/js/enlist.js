(function () {
  const form = document.getElementById('enlistForm');
  if (!form) return;

  const card = document.getElementById('enlistCard');
  const steps = document.querySelectorAll('.form-step');
  const progressSteps = document.querySelectorAll('.progress-step');
  const progressLines = document.querySelectorAll('.progress-line');
  const nextBtn = document.getElementById('nextBtn');
  const prevBtn = document.getElementById('prevBtn');
  const submitBtn = document.getElementById('submitBtn');
  const success = document.getElementById('success');
  const formError = document.getElementById('formError');

  const programmeSelect = document.getElementById('programme');
  const courseSelect = document.getElementById('course');
  const dobInput = document.getElementById('dob');

  let currentStep = 0;

  /* ---------- Steps ---------- */

  function showStep(scroll) {
    steps.forEach(function (step, index) {
      step.classList.toggle('active', index === currentStep);
    });

    progressSteps.forEach(function (step, index) {
      step.classList.toggle('active', index <= currentStep);
    });

    progressLines.forEach(function (line, index) {
      line.classList.toggle('active', index < currentStep);
    });

    prevBtn.hidden = currentStep === 0;
    nextBtn.hidden = currentStep === steps.length - 1;
    submitBtn.hidden = currentStep !== steps.length - 1;
    formError.hidden = true;

    if (currentStep === steps.length - 1) updateSummary();

    if (scroll) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function validateStep() {
    const fields = steps[currentStep].querySelectorAll('input, select, textarea');

    for (const field of fields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }

    return true;
  }

  /* ---------- Age check ---------- */

  function calculateAge(dob) {
    const birthDate = new Date(dob + 'T00:00:00');
    const today = new Date();

    let age = today.getFullYear() - birthDate.getFullYear();
    const month = today.getMonth() - birthDate.getMonth();

    if (month < 0 || (month === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }

    return age;
  }

  function validateAge() {
    const age = Number(document.getElementById('age').value);
    const actualAge = calculateAge(dobInput.value);
    const message = document.getElementById('errAge');

    if (age !== actualAge) {
      message.textContent =
        'Your age (' + age + ') does not match your date of birth (expected ' + actualAge + ').';
      return false;
    }

    message.textContent = '';
    return true;
  }

  // A date of birth cannot be in the future
  dobInput.max = new Date().toISOString().split('T')[0];

  /* ---------- Numbers only fields ---------- */

  function onlyNumbers(inputId, maxLength) {
    const field = document.getElementById(inputId);
    if (!field) return;

    field.addEventListener('keydown', function (event) {
      if (event.ctrlKey || event.metaKey) return;
      if (['Backspace', 'Delete', 'Tab', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(event.key)) return;
      if (!/^[0-9]$/.test(event.key)) event.preventDefault();
    });

    field.addEventListener('input', function () {
      field.value = field.value.replace(/[^0-9]/g, '').slice(0, maxLength);
    });
  }

  onlyNumbers('phone', 10);
  onlyNumbers('emergencyContact', 10);
  onlyNumbers('age', 2);

  /* ---------- Course list follows the chosen programme ---------- */

  const allCourses = Array.from(courseSelect.querySelectorAll('option[data-programme]'));

  function updateCourses() {
    const programme = programmeSelect.value;

    courseSelect.innerHTML = '';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = programme ? 'Choose a course' : 'Choose a programme first';
    courseSelect.appendChild(placeholder);

    allCourses.forEach(function (option) {
      if (option.dataset.programme === programme) {
        courseSelect.appendChild(option);
      }
    });
  }

  programmeSelect.addEventListener('change', updateCourses);
  updateCourses();

  /* ---------- Summary ---------- */

  function updateSummary() {
    document.getElementById('summaryName').textContent = document.getElementById('name').value;
    document.getElementById('summaryEmail').textContent = document.getElementById('email').value;
    document.getElementById('summaryProgramme').textContent = programmeSelect.value;
    document.getElementById('summaryCourse').textContent = courseSelect.value;
  }

  /* ---------- Buttons ---------- */

  nextBtn.addEventListener('click', function () {
    if (!validateStep()) return;
    if (currentStep === 0 && !validateAge()) return;

    currentStep++;
    showStep(true);
  });

  prevBtn.addEventListener('click', function () {
    currentStep--;
    showStep(true);
  });

  /* ---------- Submit ---------- */

  form.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (!validateStep()) return;

    formError.hidden = true;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    try {
      const response = await fetch(form.getAttribute('action'), {
        method: 'POST',
        body: new FormData(form)
      });

      let result = {};
      try {
        result = await response.json();
      } catch (error) {
        // The server did not return JSON
      }

      if (!response.ok) {
        throw new Error(result.message || 'Application submission failed.');
      }

      form.hidden = true;
      document.querySelector('.progress').hidden = true;
      success.hidden = false;
      success.focus();
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } catch (error) {
      formError.textContent = error.message || 'Something went wrong. Please try again.';
      formError.hidden = false;
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Application';
    }
  });

  showStep(false);
})();
