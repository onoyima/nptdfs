(function () {
  "use strict";

  document.addEventListener('DOMContentLoaded', function() {
    let forms = document.querySelectorAll('.footer-widget__newsletter');
    
    // Check if any forms exist
    if (forms.length > 0) {
      forms.forEach(function(e) {
        e.addEventListener('submit', function(event) {
          event.preventDefault();

          let thisForm = this;
          let action = thisForm.getAttribute('action');
          let recaptcha = thisForm.getAttribute('data-recaptcha-site-key');
          
          if (!action) {
            displayError('The form action property is not set!');
            return;
          }

          // Ensure the elements exist before accessing them
          let loadingElement = document.querySelector('.loading2');
          let errorMessageElement = document.querySelector('.error-message2');
          let sentMessageElement = document.querySelector('.sent-message2');

          if (loadingElement) loadingElement.classList.add('d-block');
          if (errorMessageElement) errorMessageElement.classList.remove('d-block');
          if (sentMessageElement) sentMessageElement.classList.remove('d-block');

          let formData = new FormData(thisForm);

          if (recaptcha) {
            if (typeof grecaptcha !== "undefined") {
              grecaptcha.ready(function() {
                try {
                  grecaptcha.execute(recaptcha, {action: 'php_email_form_submit'})
                    .then(token => {
                      formData.set('recaptcha-response', token);
                      php_email_form_submit(action, formData);
                    });
                } catch(error) {
                  displayError(error);
                }
              });
            } else {
              displayError('The reCaptcha javascript API url is not loaded!');
            }
          } else {
            php_email_form_submit(action, formData);
          }
        });
      });
    }
  });

  function php_email_form_submit(action, formData) {
    fetch(action, {
      method: 'POST',
      body: formData,
      headers: {'X-Requested-With': 'XMLHttpRequest'}
    })
    .then(response => {
      if (response.ok) {
        return response.text();
      } else {
        throw new Error(`${response.status} ${response.statusText} ${response.url}`);
      }
    })
    .then(data => {
      let loadingElement = document.querySelector('.loading2');
      let sentMessageElement = document.querySelector('.sent-message2');
      if (loadingElement) loadingElement.classList.remove('d-block');
      if (sentMessageElement) sentMessageElement.classList.add('d-block');
      if (data.trim() == 'OK') {
        document.querySelector('.footer-widget__newsletter').reset(); // Reset form on success
      } else {
        throw new Error(data ? data : 'Form submission failed and no error message returned from: ' + action);
      }
    })
    .catch(error => {
      displayError(error);
    });
  }

  function displayError(error) {
    let loadingElement = document.querySelector('.loading2');
    let errorMessageElement = document.querySelector('.error-message2');
    if (loadingElement) loadingElement.classList.remove('d-block');
    if (errorMessageElement) {
      errorMessageElement.innerHTML = error;
      errorMessageElement.classList.add('d-block');
    }
  }

})();
