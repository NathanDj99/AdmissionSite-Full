(function () {
  const API_URL = '/api/applicants';

  const applicantForm = document.getElementById('applicantForm');
  const formSection = document.getElementById('formSection');
  const applicantTable = document.getElementById('applicantTable');
  const emptyMessage = document.getElementById('emptyMessage');

  const openForm = document.getElementById('openForm');
  const closeForm = document.getElementById('closeForm');
  const cancelForm = document.getElementById('cancelForm');
  const saveButton = document.getElementById('saveApplicantBut');

  const searchInput = document.getElementById('searchInput');
  const statusFilter = document.getElementById('statusFilter');

  let applicants = [];

  /* ---------- Helpers ---------- */

  // Prevent HTML injection when displaying user input
  function escapeHTML(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function toast(message, type) {
    const area = document.getElementById('toastArea');
    const item = document.createElement('div');

    item.className = 'toast ' + (type || '');
    item.textContent = message;
    area.appendChild(item);

    setTimeout(function () {
      item.remove();
    }, 4000);
  }

  /* ---------- Statistics ---------- */

  function updateStatistics() {
    const count = function (status) {
      return applicants.filter(function (a) {
        return a.status === status;
      }).length;
    };

    document.getElementById('totalApplicants').textContent = applicants.length;
    document.getElementById('pendingApplicants').textContent = count('pending');
    document.getElementById('acceptedApplicants').textContent = count('accepted');
    document.getElementById('rejectedApplicants').textContent = count('rejected');
  }

  /* ---------- Table ---------- */

  function displayApplicants() {
    const search = searchInput.value.toLowerCase().trim();
    const filter = statusFilter.value;

    const filtered = applicants.filter(function (applicant) {
      const matchesSearch =
        String(applicant.name || '').toLowerCase().includes(search) ||
        String(applicant.id || '').toLowerCase().includes(search) ||
        String(applicant.email || '').toLowerCase().includes(search);

      const matchesStatus = filter === 'all' || applicant.status === filter;

      return matchesSearch && matchesStatus;
    });

    applicantTable.innerHTML = filtered
      .map(function (applicant) {
        const id = escapeHTML(applicant.id);

        return `
        <tr>
          <td data-label="Application ID">${id}</td>
          <td data-label="Applicant">${escapeHTML(applicant.name)}</td>
          <td data-label="Email">${escapeHTML(applicant.email)}</td>
          <td data-label="Programme">${escapeHTML(applicant.programme)}</td>
          <td data-label="Status">
            <span class="status ${escapeHTML(applicant.status)}">${escapeHTML(applicant.status)}</span>
          </td>
          <td data-label="Actions">
            <div class="action-buttons">
              <button type="button" class="edit-btn" data-action="edit" data-id="${id}">Edit</button>
              ${applicant.status !== 'accepted'
                ? `<button type="button" class="accept-btn" data-action="accept" data-id="${id}">Accept</button>`
                : ''}
              ${applicant.status !== 'rejected'
                ? `<button type="button" class="reject-btn" data-action="reject" data-id="${id}">Reject</button>`
                : ''}
              <button type="button" class="delete-btn" data-action="delete" data-id="${id}">Delete</button>
            </div>
          </td>
        </tr>`;
      })
      .join('');

    emptyMessage.hidden = filtered.length > 0;
    updateStatistics();
  }

  async function loadApplicants() {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) throw new Error('Could not fetch applicants');

      applicants = await response.json();
      displayApplicants();
    } catch (error) {
      console.error('Loading applicants failed:', error);
      toast('Could not load applicants. Please refresh the page.', 'error');
    }
  }

  /* ---------- Add / edit form ---------- */

  function showForm() {
    applicantForm.reset();
    document.getElementById('editId').value = '';
    document.getElementById('formTitle').textContent = 'Add New Applicant';

    formSection.hidden = false;
    formSection.scrollIntoView({ behavior: 'smooth' });
    document.getElementById('fullName').focus({ preventScroll: true });
  }

  function hideForm() {
    formSection.hidden = true;
    applicantForm.reset();
    document.getElementById('editId').value = '';
  }

  openForm.addEventListener('click', showForm);
  closeForm.addEventListener('click', hideForm);
  cancelForm.addEventListener('click', hideForm);

  document.getElementById('addNav').addEventListener('click', function (event) {
    event.preventDefault();
    showForm();
  });

  applicantForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    const editId = document.getElementById('editId').value;

    const applicantData = {
      name: document.getElementById('fullName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      programme: document.getElementById('programme').value,
      status: document.getElementById('applicantStatus').value
    };

    saveButton.disabled = true;

    try {
      const response = await fetch(editId ? API_URL + '/' + editId : API_URL, {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(applicantData)
      });

      const result = await response.json();

      if (!response.ok) throw new Error(result.message || 'Failed to save applicant');

      toast(result.message || 'Applicant saved successfully!', 'success');

      await loadApplicants();
      hideForm();
    } catch (error) {
      console.error('Applicant submission error:', error);
      toast(error.message, 'error');
    } finally {
      saveButton.disabled = false;
    }
  });

  /* ---------- Table actions: edit, accept, reject, delete ---------- */

  applicantTable.addEventListener('click', async function (event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

    if (action === 'edit') {
      const applicant = applicants.find(function (a) {
        return String(a.id) === String(id);
      });

      if (!applicant) {
        toast('Applicant not found', 'error');
        return;
      }

      document.getElementById('editId').value = applicant.id;
      document.getElementById('fullName').value = applicant.name || '';
      document.getElementById('email').value = applicant.email || '';
      document.getElementById('phone').value = applicant.phone || '';
      document.getElementById('programme').value = applicant.programme || '';
      document.getElementById('applicantStatus').value = applicant.status || 'pending';
      document.getElementById('formTitle').textContent = 'Edit Applicant';

      formSection.hidden = false;
      formSection.scrollIntoView({ behavior: 'smooth' });
      return;
    }

    try {
      let response;

      if (action === 'accept' || action === 'reject') {
        response = await fetch(API_URL + '/' + id + '/status', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: action === 'accept' ? 'accepted' : 'rejected' })
        });
      } else if (action === 'delete') {
        if (!confirm('Are you sure you want to delete this applicant?')) return;

        response = await fetch(API_URL + '/' + id, { method: 'DELETE' });
      } else {
        return;
      }

      const result = await response.json();

      if (!response.ok) throw new Error(result.message || 'Operation failed');

      toast(result.message, 'success');
      await loadApplicants();
    } catch (error) {
      console.error('Applicant action error:', error);
      toast(error.message || 'Something went wrong', 'error');
    }
  });

  /* ---------- Search, filter, start-up ---------- */

  searchInput.addEventListener('input', displayApplicants);
  statusFilter.addEventListener('change', displayApplicants);

  document.querySelectorAll('.sidebar-nav .soon').forEach(function (link) {
    link.addEventListener('click', function (event) {
      event.preventDefault();
      toast('Coming soon', '');
    });
  });

  loadApplicants();
})();
