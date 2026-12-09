  /**
   * main.js
   * Portfolio – Douglas Mendoza
   * Autor: Douglas Mendoza
   * Última actualización: 2026-01
   */

  (() => {
    'use strict';

    /* ---------------------------
       Helpers
    --------------------------- */
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    const prefersReducedMotion = () =>
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ==========================================================
       1) Footer: año automático
    ========================================================== */
    function initYear() {
      const yearEl = document.getElementById('year');
      if (!yearEl) return;

      const startYear = 2024;
      const currentYear = new Date().getFullYear();

      yearEl.textContent =
        currentYear > startYear ? `${startYear} – ${currentYear}` : `${startYear}`;
    }

    /* ==========================================================
       2) Menú móvil
    ========================================================== */
    function initMobileNav() {
      const navMobile = $('#navMobile');
      if (!navMobile) return;

      const closeMobileNav = () => {
        if (navMobile.open) navMobile.open = false;
      };

      document.addEventListener('click', (e) => {
        // cerrar (x) o click en overlay
        if (e.target.matches('[data-close]') || e.target === lightbox) {
          closeLightbox();
          return;
        }
      
        // abrir desde thumbs
        const btn = e.target.closest('.js-lightbox');
        if (btn) {
          openLightbox(btn.dataset.src, btn.dataset.alt);
        }
      });


      document.addEventListener(
        'touchstart',
        (e) => {
          if (navMobile.open && !e.target.closest('#navMobile')) {
            closeMobileNav();
          }
        },
        { passive: true }
      );

      return { closeMobileNav };
    }

    /* ==========================================================
       3) Lightbox (certificados u otras imágenes)
    ========================================================== */
    function initLightbox() {
      const lightbox = $('#lightbox');
      const lightboxImg = $('#lightboxImg');
      const lightboxCaption = $('#lightboxCaption');

      if (!lightbox || !lightboxImg || !lightboxCaption) return;

      const isOpen = () => lightbox.classList.contains('open');

      const openLightbox = (src, alt) => {
        if (!src) return;
        lightboxImg.src = src;
        lightboxImg.alt = alt || 'Imagen';
        lightboxCaption.textContent = alt || '';
        lightbox.classList.add('open');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.classList.add('no-scroll');
      };

      const closeLightbox = () => {
        lightbox.classList.remove('open');
        lightbox.setAttribute('aria-hidden', 'true');
        lightboxImg.src = '';
        lightboxImg.alt = '';
        lightboxCaption.textContent = '';
        document.body.classList.remove('no-scroll');
      };

      document.addEventListener('click', (e) => {
        const btn = e.target.closest('.js-lightbox');
        if (btn) {
          openLightbox(btn.dataset.src, btn.dataset.alt);
          return;
        }

        if (e.target.matches('[data-close]')) {
          closeLightbox();
        }
      });

      return { isOpen, closeLightbox };
    }

    /* ==========================================================
       4) Tabs de certificaciones
    ========================================================== */
    function initCertTabs() {
      const tabs = $$('.cert-tab');
      const panels = $$('.cert-panel');
    
      if (!tabs.length || !panels.length) return;
    
      // Colapsar SOLO galerías por defecto
      $$('.cert-gallery').forEach((g) => g.classList.add('is-collapsed'));
    
      // Helper: devuelve el dict actual (o ES como fallback)
      const getDict = () => window.__i18nDict || (window.i18n ? window.i18n.es : null) || {};
    
      // Helper: detecta si el panel es IT o GEO para elegir "Ver 27 más" vs "Ver 11 más"
      const getMoreKeyByPanel = (panelEl) => {
        if (!panelEl) return 'cert_more_29';
        return panelEl.id === 'certs-geo' ? 'cert_more_11' : 'cert_more_29';
      };
    
      // Helper: setea el texto correcto del botón según estado colapsado/expandido
      const setMoreButtonLabel = (btn, collapsed) => {
        if (!btn) return;
        const dict = getDict();
      
        const panel = btn.closest('.cert-panel');
        const moreKey = getMoreKeyByPanel(panel);
      
        const moreText = dict[moreKey] || btn.textContent.trim();
        const lessText = dict.cert_less || 'Ver menos';
      
        btn.textContent = collapsed ? moreText : lessText;
      };
    
      // Botones "Ver más" (por panel)
      $$('.cert-more').forEach((btn) => {
        btn.addEventListener('click', () => {
          const panel = btn.closest('.cert-panel');
          if (!panel) return;
        
          const gallery = $('.cert-gallery', panel);
          if (!gallery) return;
        
          const collapsed = gallery.classList.toggle('is-collapsed');
          setMoreButtonLabel(btn, collapsed);
        });
      });
    
      // Click en pestaña
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          // Desactivar todo
          tabs.forEach((t) => {
            t.classList.remove('is-active');
            t.setAttribute('aria-selected', 'false');
          });
        
          panels.forEach((p) => {
            p.classList.remove('is-active');
            p.hidden = true;
          });
        
          // Activar seleccionado
          tab.classList.add('is-active');
          tab.setAttribute('aria-selected', 'true');
        
          const targetSel = tab.dataset.target;
          const target = targetSel ? $(targetSel) : null;
          if (!target) return;
        
          target.hidden = false;
          target.classList.add('is-active');
        
          // Al cambiar de categoría: colapsar y resetear botón según idioma actual
          const gallery = $('.cert-gallery', target);
          const btn = $('.cert-more', target);
        
          if (gallery) gallery.classList.add('is-collapsed');
          setMoreButtonLabel(btn, true);
        });
      });
    
      // ✅ Importante: al iniciar, asegurá que cada botón tenga su texto correcto según idioma actual
      $$('.cert-panel').forEach((panel) => {
        const gallery = $('.cert-gallery', panel);
        const btn = $('.cert-more', panel);
        const collapsed = gallery ? gallery.classList.contains('is-collapsed') : true;
        setMoreButtonLabel(btn, collapsed);
      });
    }


    /* ==========================================================
       5) Modal de zoom de logos
    ========================================================== */
    function initImageModal() {
      const modal = $('#img-modal');
      const modalImg = $('#img-modal-src');
      const closeBtn = modal ? $('.img-close', modal) : null;
    
      if (!modal || !modalImg || !closeBtn) return;
    
      const isOpen = () => modal.classList.contains('is-open');
    
      const openModal = (src, alt) => {
        if (!src) return;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        modalImg.src = src;
        modalImg.alt = alt || 'Logo';
        document.body.style.overflow = 'hidden';
      };
    
      const closeModal = () => {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        modalImg.src = '';
        modalImg.alt = '';
        document.body.style.overflow = '';
      };
    
      // ✅ SOLO logos e imágenes marcadas como zoomable
      $$('.xp-logo img, .zoomable').forEach((img) => {
        img.addEventListener('click', () => openModal(img.src, img.alt));
      });
    
      closeBtn.addEventListener('click', closeModal);

      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    
      return { isOpen, closeModal };
    }


    /* ==========================================================
       6) Kicker dinámico (rotación de frases) - i18n ready
    ========================================================== */
    function initKickerDynamic() {
      const el = $('.kicker-dynamic .kicker-word');
      if (!el) return;

      const words =
        (Array.isArray(window.__kickerWords) && window.__kickerWords.length)
          ? window.__kickerWords
          : [
              'Apps · Administración · Implementación · Soporte Funcional',
              'Infraestructura · Seguridad · SysAdmin · Cloud · Escalabilidad',
              'DB · Observabilidad · Métricas · Performance · Optimización',
              'Programación · Python · PowerShell · Bash · Automatización',
              'Oil & Gas · Ingeniería · Perforación · Workover · Geonavegación',
            ];

      if (prefersReducedMotion()) {
        el.textContent = words[0];
        return;
      }

      let i = 0;
      const OUT_CLASS = 'is-out';
      const INTERVAL_MS = 5000;
      const OUT_MS = 220;

      // evita intervalos duplicados
      if (window.__kickerIntervalId) clearInterval(window.__kickerIntervalId);

      window.__kickerIntervalId = setInterval(() => {
        el.classList.add(OUT_CLASS);

        window.setTimeout(() => {
          i = (i + 1) % words.length;
          el.textContent = words[i];
          el.classList.remove(OUT_CLASS);
        }, OUT_MS);
      }, INTERVAL_MS);
    }

    /* ==========================================================
       7) Efecto typing en H1
       (corre una sola vez)
    ========================================================== */
    let typingRan = false;

    function initH1Typing() {
      const el = $('.h1-typing');
      if (!el) return;
      if (prefersReducedMotion()) return;
      if (typingRan) return;

      const text = el.textContent.trim();
      if (!text) return;

      typingRan = true;
      el.textContent = '';
      let i = 0;

      const SPEED_MS = 38;

      const type = () => {
        el.textContent = text.slice(0, i++);
        if (i <= text.length) window.setTimeout(type, SPEED_MS);
      };

      type();
    }

    /* ==========================================================
       8) ESC global
    ========================================================== */
    function initGlobalEscapeHandlers(deps) {
      document.addEventListener('keydown', (e) => {
        if (e.key !== 'Escape') return;
      
        // 1) Cerrar lightbox primero
        if (deps.lightbox?.isOpen?.()) {
          deps.lightbox.closeLightbox();
          return;
        }
      
        // 2) Cerrar modal de logos
        if (deps.imageModal?.isOpen?.()) {
          deps.imageModal.closeModal();
          return;
        }
      
        // 3) Cerrar menú móvil
        deps.mobileNav?.closeMobileNav?.();
      });
    }


    /* ==========================================================
       9) Idiomas (ES / EN / PT-BR)
       - data-i18n: texto
       - data-i18n-attr: atributos
       - data-i18n-data: dataset
    ========================================================== */
    function initLangSwitcher() {
      const root = document.documentElement;

      const i18n = {
        es: {
          // Accesibilidad / labels
          skip_to_content: "Saltar al contenido",
          brand_inicio_label: "Inicio",
          nav_aria_desktop: "Navegación principal",
          nav_aria_mobile: "Menú móvil",
          nav_open_menu_aria: "Abrir menú",
          lang_btn_aria: "Cambiar idioma",
          lang_menu_aria: "Idiomas",
          modal_preview_aria: "Vista previa",
          modal_close_aria: "Cerrar",
        
          // NAV
          nav_inicio: "Inicio",
          nav_servicios: "Servicios",
          nav_proyectos: "Proyectos",
          nav_experiencia: "Experiencia",
          nav_habilidades: "Habilidades",
          nav_certs: "Certificaciones",
          nav_edu: "Educación",
          nav_contacto: "Contacto",
          nav_menu: "Menú",
          lang_label: "Idioma",
        
          // HERO - Kicker (rotación)
          kicker_0: "Apps · Administración · Implementación · Soporte Funcional",
          kicker_list: JSON.stringify([
            "Apps · Administración · Implementación · Soporte Funcional",
            "Infraestructura · Seguridad · SysAdmin · Cloud · Escalabilidad",
            "DB · Observabilidad · Métricas · Performance · Optimización",
            "Programación · Python · PowerShell · Bash · Automatización",
            "Oil & Gas · Ingeniería · Perforación · Workover · Geonavegación",
          ]),
        
          // HERO
          hero_h1: "Ingeniería de Pozos y Tecnología Aplicada a Operaciones Oil & Gas.",
          hero_lead:
            "Ingeniero Geólogo con sólida trayectoria en perforación, workover y operaciones en tiempo real (RTO). Especializado en el diseño de programas de pozo, intervenciones, punzados y geonavegación, con foco en el monitoreo de parámetros, estándares operativos y gestión de desvíos. Combino el criterio de campo con experiencia en soporte de aplicaciones upstream e integración de datos, optimizando la toma de decisiones, la eficiencia y la continuidad operativa.",
          hero_cta_contacto: "Contactarme",
          hero_cta_cv: "Descargar CV (PDF)",
        
          // HERO - Perfil
          hero_profile_aria: "Perfil",
          hero_avatar_alt: "Foto de Douglas Mendoza",
          hero_profile_meta: "Neuquén, Argentina · Inglés B1",
          hero_mini_actual_label: "Experiencia:",
          hero_mini_actual_value: "Perforación · Workover · Geonavegación",
          hero_mini_db_label: "Aplicaciones:",
          hero_mini_db_value: "OpenWells · Corva · StarSteer · Petrel",
          hero_mini_auto_label: "Tecnología:",
          hero_mini_auto_value: "Soporte Upstream · Datos · Automatización",
          hero_btn_linkedin: "LinkedIn",
          hero_btn_email: "Email",
          hero_btn_whatsapp: "WhatsApp",
          hero_btn_github: "GitHub",
        
          // SERVICIOS (sección)
          sec_servicios: "Servicios",
          sec_servicios_desc:
            "Experiencia que integra ingeniería de perforación y workover con soporte tecnológico para operaciones Oil & Gas, desde la planificación y el seguimiento en campo hasta la continuidad de aplicaciones críticas.",
        
          srv1_title: "Soporte de aplicaciones Oil & Gas",
          srv1_desc: "Soporte funcional y técnico de aplicaciones de perforación y producción para mantener la calidad de los datos y la continuidad operativa.",
          srv1_li1: "OpenWells, Autosync, Data Analyzer y Profile",
          srv1_li2: "Gestión de incidentes, usuarios y datos operativos",
          srv1_li3: "Capacitación, troubleshooting y continuidad del servicio",
        
          srv2_title: "Perforación y workover",
          srv2_desc: "Planificación y soporte de ingeniería para perforación, workover e intervenciones de pozo, desde el programa hasta la ejecución en campo.",
          srv2_li1: "Programas operativos, workover y operaciones de punzado",
          srv2_li2: "Simulaciones de torque, drag, hidráulica y cementación",
          srv2_li3: "Tiempos, costos AFE, KPIs, NPT y seguimiento de ejecución",
        
          srv3_title: "Operaciones en tiempo real (RTO)",
          srv3_desc: "Seguimiento en tiempo real del desempeño de perforación para comparar la operación con el programa y facilitar decisiones oportunas.",
          srv3_li1: "ROP, WOB, RPM, torque, caudal, presión y ECD",
          srv3_li2: "Coeficientes de perforabilidad, tendencias y límites operativos",
          srv3_li3: "Alertas de desvíos, optimización de parámetros y coordinación con campo",
        
          srv4_title: "Geonavegación y geología operativa",
          srv4_desc: "Integración de información geológica y operacional para orientar la trayectoria del pozo y apoyar decisiones durante la perforación.",
          srv4_li1: "Seguimiento de trayectoria y correlación geológica",
          srv4_li2: "Interpretación de datos de pozo con StarSteer y Petrel",
          srv4_li3: "Correlación geológica, recomendaciones y cambios operativos",
        
          srv5_title: "Implementación y despliegue de aplicaciones",
          srv5_desc: "Puesta en producción de aplicaciones y servicios con control de configuración, validación y soporte posterior al lanzamiento.",
          srv5_li1: "Tomcat, Nginx, IIS, Apache y cPanel",
          srv5_li2: "Releases, validación, rollback y troubleshooting",
          srv5_li3: "Ambientes de prueba/producción y parametrización",
        
          srv6_title: "Infraestructura, SysAdmin y soporte IT",
          srv6_desc: "Administración y soporte de plataformas, usuarios y servicios para mantener disponibles los entornos de trabajo.",
          srv6_li1: "Windows Server, Linux, Active Directory y GPOs",
          srv6_li2: "Microsoft 365, Exchange, permisos y accesos",
          srv6_li3: "Redes, VPN, parches, backups y soporte remoto/presencial",
        
          srv7_title: "Datos, bases de datos y performance",
          srv7_desc: "Administración, análisis y optimización de datos para dar soporte a aplicaciones y decisiones operativas.",
          srv7_li1: "Oracle, SQL Server y MySQL",
          srv7_li2: "Roles, permisos, backups y accesos",
          srv7_li3: "Consultas, procedimientos, ETL y reportes",
        
          srv8_title: "Monitoreo y automatización",
          srv8_desc: "Observabilidad de aplicaciones e infraestructura, más automatizaciones que reducen tareas manuales y ayudan a detectar incidentes temprano.",
          srv8_li1: "Grafana, Nagios XI, alertas, métricas y análisis de logs",
          srv8_li2: "Python, PowerShell, Bash y herramientas internas",
          srv8_li3: "Análisis de causa raíz, scripts y reportes operativos",
        
          // PROYECTOS
          sec_proyectos: "Proyectos",
          sec_proyectos_desc:
            "Soluciones reales desarrolladas y operadas en entornos productivos. Automatización, monitoreo y herramientas orientadas a reducir incidentes y mejorar la eficiencia operativa.",

          proj5_tag: "Portal web · Operaciones IT",
          proj5_title: "Portal de aplicaciones y soporte IT",
          proj5_li1: "Integra accesos y tareas de soporte para OpenWells, PAS, PDME y otras aplicaciones internas.",
          proj5_li2: "Permite realizar consultas mediante múltiples conexiones a bases Oracle y SQL Server.",
          proj5_li3: "Reúne monitoreo de equipos y diagnóstico remoto de conectividad, sistema y procesos.",
          proj5_stack: "Python · Plotly Dash · Flask · Dash Bootstrap Components",
          proj5_result: "gestión unificada de aplicaciones, bases y soporte remoto",
          proj5_img1_alt: "Panel principal con indicadores de equipos y accesos a aplicaciones",
          proj5_img2_alt: "Módulo de soporte IT con diagnóstico remoto de equipos",

          proj6_tag: "Geología · Modelo estático",
          proj6_title: "Modelo estático de la Arena O-12 – Yacimiento OFIM CNX 09",
          proj6_li1: "Integración y correlación de registros de 122 pozos del yacimiento y 82 pozos vecinos.",
          proj6_li2: "Interpretación estratigráfica y estructural con apoyo de sísmica 3D y mapas geológicos.",
          proj6_li3: "Caracterización petrofísica y estimación de volúmenes y reservas de hidrocarburos.",
          proj6_img1_alt: "Mapas sedimentológicos, secciones estratigráficas y estructurales, y mapa estructural de la Arena O-12",
          proj6_img2_alt: "Mapas de isopropiedades del yacimiento OFIM CNX 09",
          proj6_method_label: "Stack:",
          proj6_method: "Petrel · OFM · AutoCAD · MicroStation",
          proj6_result: "modelo integrado y estimación de reservas",
        
          proj1_tag: "Analítica",
          proj1_title: "Analítica de Soporte Operativo",
          proj1_li1: "Panel de KPIs para INC/REQ: volumen, estados y SLA promedio.",
          proj1_li2: "Análisis Pareto, tendencias y tortas por aplicación / CI / descripción.",
          proj1_li3: "Soporta drill-down: click en gráficos para ver el detalle y acelerar decisiones.",
          proj1_result: "visibilidad operativa y toma de decisiones",
          proj1_img1_alt: "Analítica de soporte (Totalizadores)",
          proj1_img1_alt_img: "Analítica de soporte (Totalizadores)",
          proj1_img2_alt: "KPIs y análisis (Pareto / tendencias / tortas)",
          proj1_img2_alt_img: "KPIs y análisis (Pareto / tendencias / tortas)",

          proj2_tag: "Automatización",
          proj2_title: "Aplicación de escritorio de soporte",
          proj2_li1: "Automatiza tareas repetitivas y consultas a múltiples fuentes.",
          proj2_li2: "Centraliza bases y utilidades en una sola interfaz para el equipo de soporte.",
          proj2_li3: "Enfoque en estabilidad: menos pasos manuales y menos errores operativos.",
          proj2_result: "menos tareas manuales",
          proj2_img1_alt: "App interna de soporte (Consultas, comando, ABM, Scritps)",
          proj2_img1_alt_img: "App interna de soporte (Consultas, comando, ABM, Scritps)",
          proj2_img2_alt: "App interna de soporte (Acerca de)",
          proj2_img2_alt_img: "App interna de soporte (Acerca de)",

          proj3_tag: "Monitoreo",
          proj3_title: "Dashboard de monitoreo operativo",
          proj3_li1: "Monitoreo de PCs de operaciones de pozo (Drilling, Workover, Pulling).",
          proj3_li2: "Métricas y alertas para apps críticas (OpenWells, Autosync, YClick).",
          proj3_li3: "Detección temprana para reducir incidentes y tiempos de indisponibilidad.",
          proj3_result: "detección temprana",
          proj3_img1_alt: "Estado Operativo de Equipos y Aplicaciones",
          proj3_img1_alt_img: "Estado Operativo de Equipos y Aplicaciones",
          proj3_img2_alt: "Historia del Equipo",
          proj3_img2_alt_img: "Historia del Equipo",

          proj4_tag: "Perforación",
          proj4_title: "VCDE – Macolla Cacique Chaima (Pad de 50 pozos)",
          proj4_li1: "Visualización y definición del desarrollo del pad bajo metodología FEL.",
          proj4_li2: "Ingeniería de pozo y planificación operativa (programas, materiales y servicios).",
          proj4_li3: "Ejecución y control de KPIs, NPT y performance de perforación.",
          proj4_result: "control operativo, minimizar riesgos",
          proj4_img1_alt: "Vista general del Pad (Fotografía aérea y diseño de software)",
          proj4_img1_alt_img: "Vista general del Pad (Fotografía aérea y diseño de software)",
          proj4_img2_alt: "Trayectoria del pozo en Compass (plan direccional, análisis anticolisión), curva de profundidad vs. tiempo y esquema del pozo",
          proj4_img2_alt_img: "Trayectoria del pozo en Compass (plan direccional, análisis anticolisión), curva de profundidad vs. tiempo y esquema del pozo",
          
          label_tip: "Tip:",
          label_stack: "Stack:",
          label_resultado: "Resultado:",
          proj_cta_demo: "Pedir detalles",
        
          // EXPERIENCIA
          sec_experiencia: "Experiencia",
          sec_experiencia_desc:
            "Mi trayectoria combina la ingeniería geológica y de perforación, la planificación y el seguimiento de operaciones en campo con la tecnología y el soporte de aplicaciones. Integro ambas áreas para responder a necesidades de Oil & Gas con soluciones técnicas y digitales.",
        
          xp_econat_logo_alt: "Logo ECONAT",
          xp_doctec_logo_alt: "Logo DOCTEC",
          xp_pdvsa_logo_alt: "Logo PDVSA",
        
          xp_remote: "Remoto",
          xp_on_site: "Presencial",
          xp_on_site_remote: "Presencial/Remoto",
          xp_loc_neuquen_ar: "Neuquén, Argentina",
          xp_loc_caba_ar: "CABA, Argentina",
          xp_loc_monagas_ve: "Monagas, Venezuela",
        
          xp1_title: "Administración y soporte de aplicaciones",
          xp1_dates: "Abril 2022 – Actual",
          xp1_li1: "Despliegue y soporte de aplicaciones de operaciones de pozos (on-prem y cloud).",
          xp1_li2: "BD Oracle/SQL Server: performance, accesos, scripts SQL (DML/DCL), SP y triggers.",
          xp1_li3: "Automatización con Python (PySide6), batch y Selenium (flujos en app propia).",
          xp1_li4: "Observabilidad e incidentes: Grafana + logs + ServiceNow ITCM (Kanban).",
          xp1_li5: "Soporte y capacitación a usuarios (OpenWells, Autosync, Data Analyzer, Profile, RTIC).",
        
          xp2_title: "Sysadmin e implementación de aplicaciones",
          xp2_dates: "Agosto 2021 – Mayo 2024",
          xp2_li1: "Linux (Ubuntu) y Windows Server (on-prem/cloud): servicios, firewall, red y acceso remoto.",
          xp2_li2: "Web/IIS/Apache/Nginx y despliegues con cPanel.",
          xp2_li3: "Tomcat + MySQL + SQL Server: implementación y mantenimiento (Testing/Prod).",
          xp2_li4: "Monitoreo con Nagios XI + troubleshooting por logs.",
          xp2_li5: "Testing y APIs: TestLink + Postman/SoapUI; releases (Mantis/ClickUp).",
        
          xp3_title: "Ingeniero de Perforación",
          xp3_dates: "Febrero 2013 – Julio 2017",
          xp3_li1: "Diseño y replanificación de trayectorias de pozos direccionales (Compass / Landmark).",
          xp3_li2: "Simulación de torque, drag, hidráulica y cementación para optimizar la perforación.",
          xp3_li3: "Elaboración de procedimientos operativos de perforación y workover.",
          xp3_li4: "Estimación de tiempos y costos (AFE) y control de ejecución en campo.",
          xp3_li5: "Análisis de KPIs y NPT para seguimiento del desempeño operativo.",
        
          // HABILIDADES
          sec_habilidades: "Habilidades",
          sec_habilidades_desc: "Tecnologías, herramientas y conocimientos aplicados en entornos productivos y operativos.",
          skills_it_title: "Tecnologías & IT",
          skills_geo_title: "Geociencias e Ingeniería",
          skills_methods_title: "Metodologías",
          skills_methods_agile: "Agile (Scrum, Kanban, SAFe)",
          skills_lang_title: "Idiomas",
          skills_lang_es: "Español — Nativo",
          skills_lang_en: "Inglés — Pre-Intermediate (B1)",
        
          // CERTIFICACIONES
          sec_certs: "Certificaciones",
          sec_certs_desc: "Formación orientada al fortalecimiento de competencias técnicas y profesionales.",
          cert_tabs_aria: "Categorías de certificaciones",
          cert_tab_it: "Tecnología & IT",
          cert_tab_geo: "Perforación & Geociencia",
          cert_more_29: "Ver 29 más",
          cert_more_11: "Ver 11 mas",
          cert_less: "Ver menos",

          cert_tec33_title: "Data Analytics con Python",
          cert_tec33_alt: "Certificado de Data Analytics con Python",
          cert_tec32_title: "Introducción a Inteligencia Artificial",
          cert_tec32_alt: "Curso de Introducción a Inteligencia Artificial",
          cert_tec31_title: "Qt / PySide",
          cert_tec30_title: "Scrum / Agile",
          cert_tec29_title: "C# .NET",
          cert_tec28_title: "POO con IA",
          cert_tec27_title: "IA",
          cert_tec26_title: "Azure",
          cert_tec25_title: "SQL Server Programming",
          cert_tec24_title: "Javascript",
          cert_tec23_title: "Desarrollo Web",
          cert_tec22_title: "Lenguaje R",
          cert_tec21_title: "SQL Databases",
          cert_tec20_title: "SQL Server 2019",
          cert_tec19_title: "Seguridad Linux",
          cert_tec18_title: "Linux Scripting",
          cert_tec17_title: "Seguridad Web",
          cert_tec16_title: "Ethical Hacking",
          cert_tec15_title: "Redes Linux",
          cert_tec14_title: "Seguridad Redes",
          cert_tec13_title: "Informática Forense",
          cert_tec12_title: "Seguridad Windows",
          cert_tec11_title: "Mobile Hacking",
          cert_tec10_title: "HTTPS",
          cert_tec9_title: "Linux Administrador",
          cert_tec8_title: "Criptografía",
          cert_tec7_title: "Python Programming",
          cert_tec6_title: "Operador Linux",
          cert_tec5_title: "Python",
          cert_tec4_title: "Redes",
          cert_tec3_title: "Linux",
          cert_tec2_title: "Seguridad Informatica",
          cert_tec1_title: "Base de datos",

          cert_ing15_title: "Geomecanica",
          cert_ing14_title: "StressCheck / CasingSeat",
          cert_ing13_title: "WellCat",
          cert_ing12_title: "OpenWells",
          cert_ing11_title: "WellPlan",
          cert_ing10_title: "Compass",
          cert_ing9_title: "DrillWorks",
          cert_ing8_title: "Excel",
          cert_ing7_title: "Perforación Direccional",
          cert_ing6_title: "Cementación",
          cert_ing5_title: "Fluidos de Perforación",
          cert_ing4_title: "DIMS",
          cert_ing3_title: "Estratigrafía",
          cert_ing2_title: "EEII y Geología Operacional",
          cert_ing1_title: "Geología del subsuelo",

        
          // EDUCACIÓN
          sec_edu: "Educación",
          sec_edu_desc: "Formación académica y técnica complementaria a mi experiencia profesional.",
          edu_status_done: "Finalizada",
          edu1_title: "Seguridad Informática",
          edu1_meta: "Educación IT - Argentina · 2020 – 2021 ·",
          edu2_title: "Ingeniero Geólogo",
          edu2_meta: "Universidad de Oriente - Venezuela · 2004 – 2011 ·",
          edu_tag_networks: "Redes",
          edu_tag_winlinux: "Windows/Linux",
          edu_tag_eh: "Hacking ético",
          edu_tag_forensics: "Forense",
          edu_tag_geology: "Geología",
          edu_tag_engineering: "Ingeniería",
          edu_tag_reservoirs: "Reservorios",
          edu_tag_drilling: "Perforación",
          edu_btn_view_cert: "Ver Certificado",
          edu_btn_view_title: "Ver Título",
          edu1_alt: "Certificado - Ciberseguridad",
          edu2_alt: "Título - Ingeniero Geólogo",
        
          // CONTACTO
          sec_contacto: "Contacto",
          sec_contacto_desc:
            "Podés contactarme para oportunidades laborales, proyectos o colaboraciones. Estoy abierto a conversar y aportar valor.",
          contact_send_email: "Enviar email",
          contact_label_email: "Email:",
          contact_label_whatsapp: "WhatsApp:",
          contact_label_linkedin: "LinkedIn:",
        
          // FOOTER
          footer_rights: "Todos los derechos reservados.",
          footer_back_top: "Volver arriba ↑",
        },
      
        en: {
          skip_to_content: "Skip to content",
          brand_inicio_label: "Home",
          nav_aria_desktop: "Main navigation",
          nav_aria_mobile: "Mobile menu",
          nav_open_menu_aria: "Open menu",
          lang_btn_aria: "Change language",
          lang_menu_aria: "Languages",
          modal_preview_aria: "Preview",
          modal_close_aria: "Close",
        
          nav_inicio: "Home",
          nav_servicios: "Services",
          nav_proyectos: "Projects",
          nav_experiencia: "Experience",
          nav_habilidades: "Skills",
          nav_certs: "Certifications",
          nav_edu: "Education",
          nav_contacto: "Contact",
          nav_menu: "Menu",
          lang_label: "Language",
        
          kicker_0: "Apps · Administration · Implementation · Functional Support",
          kicker_list: JSON.stringify([
            "Apps · Administration · Implementation · Functional Support",
            "Infrastructure · Security · SysAdmin · Cloud · Scalability",
            "DB · Observability · Metrics · Performance · Optimization",
            "Programming · Python · PowerShell · Bash · Automation",
            "Oil & Gas · Engineering · Drilling · Workover · Geosteering",
          ]),
        
          hero_h1: "Well Engineering and Technology Applied to Oil & Gas Operations.",
          hero_lead:
            "Geologist Engineer with a strong background in drilling, workover, and real-time operations (RTO). Specialized in well program design, interventions, perforating, and geosteering, with a focus on parameter monitoring, operating standards, and deviation management. I combine sound field judgment with upstream application support and data integration experience to improve decision-making, efficiency, and operational continuity.",
          hero_cta_contacto: "Contact me",
          hero_cta_cv: "Download CV (PDF)",
        
          hero_profile_aria: "Profile",
          hero_avatar_alt: "Photo of Douglas Mendoza",
          hero_profile_meta: "Neuquén, Argentina · English B1",
          hero_mini_actual_label: "Experience:",
          hero_mini_actual_value: "Drilling · Workover · Geosteering",
          hero_mini_db_label: "Applications:",
          hero_mini_db_value: "OpenWells · Corva · StarSteer · Petrel",
          hero_mini_auto_label: "Technology:",
          hero_mini_auto_value: "Upstream Support · Data · Automation",
          hero_btn_linkedin: "LinkedIn",
          hero_btn_email: "Email",
          hero_btn_whatsapp: "WhatsApp",
          hero_btn_github: "GitHub",
        
          sec_servicios: "Services",
          sec_servicios_desc:
            "Experience combining drilling and workover engineering with technology support for Oil & Gas operations, from planning and field performance tracking to continuity of critical applications.",
        
          srv1_title: "Oil & Gas application support",
          srv1_desc: "Functional and technical support for drilling and production applications to maintain data quality and operational continuity.",
          srv1_li1: "OpenWells, Autosync, Data Analyzer, and Profile",
          srv1_li2: "Incident, user, and operational data management",
          srv1_li3: "Training, troubleshooting, and service continuity",
        
          srv2_title: "Drilling and workover",
          srv2_desc: "Engineering planning and support for drilling, workover, and well interventions, from program preparation through field execution.",
          srv2_li1: "Operating programs, workover, and perforating operations",
          srv2_li2: "Torque, drag, hydraulics, and cementing simulations",
          srv2_li3: "Time, AFE costs, KPIs, NPT, and execution tracking",
        
          srv3_title: "Real-time operations (RTO)",
          srv3_desc: "Real-time drilling performance tracking to compare operations with the well program and support timely decisions.",
          srv3_li1: "ROP, WOB, RPM, torque, flow rate, pressure, and ECD",
          srv3_li2: "Drillability coefficients, trends, and operating limits",
          srv3_li3: "Deviation alerts, parameter optimization, and field coordination",
        
          srv4_title: "Geosteering and operational geology",
          srv4_desc: "Integration of geological and operational information to guide well trajectory and support decisions while drilling.",
          srv4_li1: "Trajectory tracking and geological correlation",
          srv4_li2: "Well data interpretation using StarSteer and Petrel",
          srv4_li3: "Geological correlation, recommendations, and operational changes",
        
          srv5_title: "Application deployment",
          srv5_desc: "Application and service go-lives with configuration control, validation, and post-launch support.",
          srv5_li1: "Tomcat, Nginx, IIS, Apache, and cPanel",
          srv5_li2: "Releases, validation, rollback, and troubleshooting",
          srv5_li3: "Test/production environments and configuration",
        
          srv6_title: "Infrastructure, systems, and IT support",
          srv6_desc: "Administration and support of platforms, users, and services to keep work environments available.",
          srv6_li1: "Windows Server, Linux, Active Directory, and GPOs",
          srv6_li2: "Microsoft 365, Exchange, permissions, and access",
          srv6_li3: "Networking, VPN, patching, backups, remote/on-site support",
        
          srv7_title: "Databases, data, and performance",
          srv7_desc: "Database administration, analysis, and optimization supporting applications and operational decisions.",
          srv7_li1: "Oracle, SQL Server, and MySQL",
          srv7_li2: "Roles, permissions, backups, and access",
          srv7_li3: "Queries, stored procedures, ETL, and reports",
        
          srv8_title: "Monitoring and automation",
          srv8_desc: "Application and infrastructure observability, plus automation to reduce manual work and detect incidents early.",
          srv8_li1: "Grafana, Nagios XI, alerts, metrics, and log analysis",
          srv8_li2: "Python, PowerShell, Bash, and internal tools",
          srv8_li3: "Root cause analysis, scripts, and operational reports",
        
          sec_proyectos: "Projects",
          sec_proyectos_desc:
            "Real solutions developed and operated in production environments. Automation, monitoring, and tools aimed at reducing incidents and improving operational efficiency.",

          proj5_tag: "Web portal · IT operations",
          proj5_title: "Application and IT Support Portal",
          proj5_li1: "Integrates access and support tasks for OpenWells, PAS, PDME, and other internal applications.",
          proj5_li2: "Runs queries through multiple connections to Oracle and SQL Server databases.",
          proj5_li3: "Combines equipment monitoring with remote connectivity, system, and process diagnostics.",
          proj5_stack: "Python · Plotly Dash · Flask · Dash Bootstrap Components",
          proj5_result: "unified application, database, and remote support management",
          proj5_img1_alt: "Main dashboard with equipment indicators and application shortcuts",
          proj5_img2_alt: "IT support module with remote equipment diagnostics",

          proj6_tag: "Geology · Static model",
          proj6_title: "Static Model of the O-12 Sand – OFIM CNX 09 Reservoir",
          proj6_li1: "Integrated and correlated well logs from 122 reservoir wells and 82 nearby wells.",
          proj6_li2: "Stratigraphic and structural interpretation supported by 3D seismic and geological maps.",
          proj6_li3: "Petrophysical characterization and estimation of hydrocarbon volumes and reserves.",
          proj6_img1_alt: "Sedimentological maps, stratigraphic and structural sections, and structural map of the O-12 Sand",
          proj6_img2_alt: "Isoproperty maps of the OFIM CNX 09 reservoir",
          proj6_method_label: "Stack:",
          proj6_method: "Petrel · OFM · AutoCAD · MicroStation",
          proj6_result: "integrated model and reserve estimates",
        
          proj1_tag: "Analytics",
          proj1_title: "Operational Support Analytics",
          proj1_li1: "KPI panel for INC/REQ: volume, status distribution, and average SLA.",
          proj1_li2: "Pareto analysis, trends, and donut charts by application / CI / description.",
          proj1_li3: "Drill-down support: click charts to open detailed records and speed up decisions.",
          proj1_result: "operational visibility and decision-making",
          proj1_img1_alt: "Support Analytics (Totals)",
          proj1_img1_alt_img: "Support Analytics (Totals)",
          proj1_img2_alt: "KPIs & Analytics (Pareto / Trends / Donuts)",
          proj1_img2_alt_img: "KPIs & Analytics (Pareto / Trends / Donuts)",

          proj2_tag: "Automation",
          proj2_title: "Support Desktop Application",
          proj2_li1: "Automates repetitive tasks and queries across multiple sources.",
          proj2_li2: "Centralizes databases and utilities in a single interface for the support team.",
          proj2_li3: "Stability-focused: fewer manual steps and fewer operational errors.",
          proj2_result: "fewer manual tasks",
          proj2_img1_alt: "Internal Support App (Queries, Commands, CRUD, Scripts)",
          proj2_img1_alt_img: "Internal Support App (Queries, Commands, CRUD, Scripts)",
          proj2_img2_alt: "Internal Support App (About)",
          proj2_img2_alt_img: "Internal Support App (About)",

          proj3_tag: "Monitoring",
          proj3_title: "Operational Monitoring Dashboard",
          proj3_li1: "Monitoring of well operations PCs (Drilling, Workover, Pulling).",
          proj3_li2: "Metrics and alerts for critical apps (OpenWells, Autosync, YClick).",
          proj3_li3: "Early detection to reduce incidents and downtime.",
          proj3_result: "early detection",
          proj3_img1_alt: "Operational Status of Systems and Applications",
          proj3_img1_alt_img: "Operational Status of Systems and Applications",
          proj3_img2_alt: "Equipment History",
          proj3_img2_alt_img: "Equipment History",

          proj4_tag: "Drilling",
          proj4_title: "VCDE – Pad Cacique Chaima (50 wells pad)",
          proj4_li1: "Visualization and definition of pad development using FEL methodology.",
          proj4_li2: "Well engineering and operational planning (programs, materials and services).",
          proj4_li3: "Execution and monitoring of KPIs, NPT and drilling performance.",
          proj4_result: "operational control, risk mitigation",
          proj4_img1_alt: "Overall Pad View (Aerial Photography and Software Design)",
          proj4_img1_alt_img: "Overall Pad View (Aerial Photography and Software Design)",
          proj4_img2_alt: "Well trajectory in Compass (directional plan, anti-collision analysis), depth vs. time curve, and well schematic",
          proj4_img2_alt_img: "Well trajectory in Compass (directional plan, anti-collision analysis), depth vs. time curve, and well schematic",

          label_tip: "Tip:",
          label_stack: "Stack:",
          label_resultado: "Outcome:",
          proj_cta_demo: "Request details",
        
          sec_experiencia: "Experience",
          sec_experiencia_desc:
            "My career combines geological and drilling engineering, field planning and operational follow-up with technology and application support. I bring these areas together to address Oil & Gas needs with practical technical and digital solutions.",
        
          xp_econat_logo_alt: "ECONAT logo",
          xp_doctec_logo_alt: "DOCTEC logo",
          xp_pdvsa_logo_alt: "PDVSA logo",
        
          xp_remote: "Remote",
          xp_on_site: "On-site",
          xp_on_site_remote: "On-site/Remote",
          xp_loc_neuquen_ar: "Neuquén, Argentina",
          xp_loc_caba_ar: "Buenos Aires (CABA), Argentina",
          xp_loc_monagas_ve: "Monagas, Venezuela",
        
          xp1_title: "Application Administration & Support",
          xp1_dates: "April 2022 – Present",
          xp1_li1: "Deployment and support of well operations applications (on-prem and cloud).",
          xp1_li2: "Oracle/SQL Server DB: performance, access control, SQL scripts (DML/DCL), SPs and triggers.",
          xp1_li3: "Automation with Python (PySide6), batch, and Selenium (flows in internal app).",
          xp1_li4: "Observability and incidents: Grafana + logs + ServiceNow ITCM (Kanban).",
          xp1_li5: "User support and training (OpenWells, Autosync, Data Analyzer, Profile, RTIC).",
        
          xp2_title: "SysAdmin & Application Implementation",
          xp2_dates: "August 2021 – May 2024",
          xp2_li1: "Linux (Ubuntu) and Windows Server (on-prem/cloud): services, firewall, networking, remote access.",
          xp2_li2: "Web/IIS/Apache/Nginx and deployments with cPanel.",
          xp2_li3: "Tomcat + MySQL + SQL Server: implementation and maintenance (Test/Prod).",
          xp2_li4: "Monitoring with Nagios XI and log-based troubleshooting.",
          xp2_li5: "Testing and APIs: TestLink + Postman/SoapUI; releases (Mantis/ClickUp).",
        
          xp3_title: "Drilling Engineer",
          xp3_dates: "February 2013 – July 2017",
          xp3_li1: "Design and replanning of directional well trajectories (Compass / Landmark).",
          xp3_li2: "Torque/drag, hydraulics, and cementing simulations to optimize drilling.",
          xp3_li3: "Creation of drilling and workover operating procedures.",
          xp3_li4: "Time/cost estimation (AFE) and field execution control.",
          xp3_li5: "KPI and NPT analysis to track operational performance.",
        
          sec_habilidades: "Skills",
          sec_habilidades_desc: "Technologies, tools, and knowledge applied in production and operational environments.",
          skills_it_title: "Technologies & IT",
          skills_geo_title: "Geoscience & Engineering",
          skills_methods_title: "Methodologies",
          skills_methods_agile: "Agile (Scrum, Kanban, SAFe)",
          skills_lang_title: "Languages",
          skills_lang_es: "Spanish — Native",
          skills_lang_en: "English — Pre-Intermediate (B1)",
        
          sec_certs: "Certifications",
          sec_certs_desc: "Training focused on strengthening technical and professional skills.",
          cert_tabs_aria: "Certification categories",
          cert_tab_it: "Technology & IT",
          cert_tab_geo: "Drilling & Geoscience",
          cert_more_29: "View 29 more",
          cert_more_11: "View 11 more",
          cert_less: "Ver menos",

          cert_tec33_title: "Data Analytics with Python",
          cert_tec33_alt: "Data Analytics with Python certificate",
          cert_tec32_title: "Introduction to Artificial Intelligence",
          cert_tec32_alt: "Introduction to Artificial Intelligence course",
          cert_tec31_title: "Qt / PySide",
          cert_tec30_title: "Scrum / Agile",
          cert_tec29_title: "C# .NET",
          cert_tec28_title: "OOP with AI",
          cert_tec27_title: "AI",
          cert_tec26_title: "Azure",
          cert_tec25_title: "SQL Server Programming",
          cert_tec24_title: "JavaScript",
          cert_tec23_title: "Web Development",
          cert_tec22_title: "R Language",
          cert_tec21_title: "SQL Databases",
          cert_tec20_title: "SQL Server 2019",
          cert_tec19_title: "Linux Security",
          cert_tec18_title: "Linux Scripting",
          cert_tec17_title: "Web Security",
          cert_tec16_title: "Ethical Hacking",
          cert_tec15_title: "Linux Networking",
          cert_tec14_title: "Network Security",
          cert_tec13_title: "Computer Forensics",
          cert_tec12_title: "Windows Security",
          cert_tec11_title: "Mobile Hacking",
          cert_tec10_title: "HTTPS",
          cert_tec9_title: "Linux Administrator",
          cert_tec8_title: "Cryptography",
          cert_tec7_title: "Python Programming",
          cert_tec6_title: "Linux Operator",
          cert_tec5_title: "Python",
          cert_tec4_title: "Networking",
          cert_tec3_title: "Linux",
          cert_tec2_title: "Information Security",
          cert_tec1_title: "Databases",

          cert_ing15_title: "Geomechanics",
          cert_ing14_title: "StressCheck / CasingSeat",
          cert_ing13_title: "WellCat",
          cert_ing12_title: "OpenWells",
          cert_ing11_title: "WellPlan",
          cert_ing10_title: "Compass",
          cert_ing9_title: "DrillWorks",
          cert_ing8_title: "Excel",
          cert_ing7_title: "Directional Drilling",
          cert_ing6_title: "Cementing",
          cert_ing5_title: "Drilling Fluids",
          cert_ing4_title: "DIMS",
          cert_ing3_title: "Stratigraphy",
          cert_ing2_title: "Integrated Studies & Operational Geology",
          cert_ing1_title: "Subsurface Geology",


          sec_edu: "Education",
          sec_edu_desc: "Academic and technical education that complements my professional experience.",
          edu_status_done: "Completed",
          edu1_title: "Information Security",
          edu1_meta: "IT Education - Argentina · 2020 – 2021 ·",
          edu2_title: "Geologist Engineer",
          edu2_meta: "Universidad de Oriente - Venezuela · 2004 – 2011 ·",
          edu_tag_networks: "Networking",
          edu_tag_winlinux: "Windows/Linux",
          edu_tag_eh: "Ethical hacking",
          edu_tag_forensics: "Forensics",
          edu_tag_geology: "Geology",
          edu_tag_engineering: "Engineering",
          edu_tag_reservoirs: "Reservoirs",
          edu_tag_drilling: "Drilling",
          edu_btn_view_cert: "View Certificate",
          edu_btn_view_title: "View Degree",
          edu1_alt: "Certificate - Cybersecurity",
          edu2_alt: "Degree - Geologist Engineer",
        
          sec_contacto: "Contact",
          sec_contacto_desc:
            "You can reach out for job opportunities, projects, or collaborations. I’m open to chat and deliver value.",
          contact_send_email: "Send email",
          contact_label_email: "Email:",
          contact_label_whatsapp: "WhatsApp:",
          contact_label_linkedin: "LinkedIn:",
        
          footer_rights: "All rights reserved.",
          footer_back_top: "Back to top ↑",
        },
      
        "pt-BR": {
          skip_to_content: "Ir para o conteúdo",
          brand_inicio_label: "Início",
          nav_aria_desktop: "Navegação principal",
          nav_aria_mobile: "Menu móvel",
          nav_open_menu_aria: "Abrir menu",
          lang_btn_aria: "Trocar idioma",
          lang_menu_aria: "Idiomas",
          modal_preview_aria: "Visualização",
          modal_close_aria: "Fechar",
        
          nav_inicio: "Início",
          nav_servicios: "Serviços",
          nav_proyectos: "Projetos",
          nav_experiencia: "Experiência",
          nav_habilidades: "Habilidades",
          nav_certs: "Certificações",
          nav_edu: "Educação",
          nav_contacto: "Contato",
          nav_menu: "Menu",
          lang_label: "Idioma",
        
          kicker_0: "Apps · Administração · Implementação · Suporte Funcional",
          kicker_list: JSON.stringify([
            "Apps · Administração · Implementação · Suporte Funcional",
            "Infraestrutura · Segurança · SysAdmin · Cloud · Escalabilidade",
            "BD · Observabilidade · Métricas · Performance · Otimização",
            "Programação · Python · PowerShell · Bash · Automação",
            "Oil & Gas · Engenharia · Perfuração · Workover · Geonavegação",
          ]),
        
          hero_h1: "Engenharia de Poços e Tecnologia Aplicada a Operações de Oil & Gas.",
          hero_lead:
            "Engenheiro Geólogo com sólida trajetória em perfuração, workover e operações em tempo real (RTO). Especializado no planejamento de programas de poço, intervenções, canhoneio e geonavegação, com foco no monitoramento de parâmetros, padrões operacionais e gestão de desvios. Combino conhecimento de campo com experiência em suporte a aplicações upstream e integração de dados para otimizar decisões, eficiência e continuidade operacional.",
          hero_cta_contacto: "Falar comigo",
          hero_cta_cv: "Baixar CV (PDF)",
        
          hero_profile_aria: "Perfil",
          hero_avatar_alt: "Foto de Douglas Mendoza",
          hero_profile_meta: "Neuquén, Argentina · Inglês B1",
          hero_mini_actual_label: "Experiência:",
          hero_mini_actual_value: "Perfuração · Workover · Geonavegação",
          hero_mini_db_label: "Aplicações:",
          hero_mini_db_value: "OpenWells · Corva · StarSteer · Petrel",
          hero_mini_auto_label: "Tecnologia:",
          hero_mini_auto_value: "Suporte Upstream · Dados · Automação",
          hero_btn_linkedin: "LinkedIn",
          hero_btn_email: "Email",
          hero_btn_whatsapp: "WhatsApp",
          hero_btn_github: "GitHub",
        
          sec_servicios: "Serviços",
          sec_servicios_desc:
            "Experiência que integra engenharia de perfuração e workover com suporte tecnológico para operações de Oil & Gas, do planejamento e acompanhamento em campo à continuidade de aplicações críticas.",
        
          srv1_title: "Suporte a aplicações de Oil & Gas",
          srv1_desc: "Suporte funcional e técnico a aplicações de perfuração e produção para manter a qualidade dos dados e a continuidade operacional.",
          srv1_li1: "OpenWells, Autosync, Data Analyzer e Profile",
          srv1_li2: "Gestão de incidentes, usuários e dados operacionais",
          srv1_li3: "Treinamento, troubleshooting e continuidade do serviço",
        
          srv2_title: "Perfuração e workover",
          srv2_desc: "Planejamento e suporte de engenharia para perfuração, workover e intervenções em poços, do programa à execução em campo.",
          srv2_li1: "Programas operacionais, workover e operações de canhoneio",
          srv2_li2: "Simulações de torque, drag, hidráulica e cimentação",
          srv2_li3: "Prazos, custos AFE, KPIs, NPT e acompanhamento da execução",
        
          srv3_title: "Operações em tempo real (RTO)",
          srv3_desc: "Acompanhamento em tempo real do desempenho da perfuração para comparar a operação com o programa do poço e apoiar decisões oportunas.",
          srv3_li1: "ROP, WOB, RPM, torque, vazão, pressão e ECD",
          srv3_li2: "Coeficientes de perfurabilidade, tendências e limites operacionais",
          srv3_li3: "Alertas de desvios, otimização de parâmetros e coordenação com o campo",
        
          srv4_title: "Geonavegação e geologia operacional",
          srv4_desc: "Integração de informações geológicas e operacionais para orientar a trajetória do poço e apoiar decisões durante a perfuração.",
          srv4_li1: "Acompanhamento de trajetória e correlação geológica",
          srv4_li2: "Interpretação de dados do poço com StarSteer e Petrel",
          srv4_li3: "Correlação geológica, recomendações e mudanças operacionais",
        
          srv5_title: "Implementação e deploy de aplicações",
          srv5_desc: "Entrada em produção de aplicações e serviços com controle de configuração, validação e suporte pós-implantação.",
          srv5_li1: "Tomcat, Nginx, IIS, Apache e cPanel",
          srv5_li2: "Releases, validação, rollback e troubleshooting",
          srv5_li3: "Ambientes de teste/produção e parametrização",
        
          srv6_title: "Infraestrutura, sistemas e suporte de TI",
          srv6_desc: "Administração e suporte de plataformas, usuários e serviços para manter os ambientes de trabalho disponíveis.",
          srv6_li1: "Windows Server, Linux, Active Directory e GPOs",
          srv6_li2: "Microsoft 365, Exchange, permissões e acessos",
          srv6_li3: "Redes, VPN, patches, backups e suporte remoto/presencial",
        
          srv7_title: "Dados, bancos de dados e performance",
          srv7_desc: "Administração, análise e otimização de bancos de dados para apoiar aplicações e decisões operacionais.",
          srv7_li1: "Oracle, SQL Server e MySQL",
          srv7_li2: "Roles, permissões, backups e acessos",
          srv7_li3: "Consultas, procedimentos, ETL e relatórios",
        
          srv8_title: "Monitoramento e automação",
          srv8_desc: "Observabilidade de aplicações e infraestrutura, além de automações para reduzir tarefas manuais e detectar incidentes mais cedo.",
          srv8_li1: "Grafana, Nagios XI, alertas, métricas e análise de logs",
          srv8_li2: "Python, PowerShell, Bash e ferramentas internas",
          srv8_li3: "Análise de causa raiz, scripts e relatórios operacionais",
        
          sec_proyectos: "Projetos",
          sec_proyectos_desc:
            "Soluções reais desenvolvidas e operadas em ambientes produtivos. Automação, monitoramento e ferramentas para reduzir incidentes e melhorar a eficiência operacional.",

          proj5_tag: "Portal web · Operações de TI",
          proj5_title: "Portal de aplicações e suporte de TI",
          proj5_li1: "Integra acessos e tarefas de suporte para OpenWells, PAS, PDME e outras aplicações internas.",
          proj5_li2: "Permite consultas por múltiplas conexões a bancos de dados Oracle e SQL Server.",
          proj5_li3: "Reúne monitoramento de equipamentos e diagnóstico remoto de conectividade, sistema e processos.",
          proj5_stack: "Python · Plotly Dash · Flask · Dash Bootstrap Components",
          proj5_result: "gestão unificada de aplicações, bancos e suporte remoto",
          proj5_img1_alt: "Painel principal com indicadores de equipamentos e acessos a aplicações",
          proj5_img2_alt: "Módulo de suporte de TI com diagnóstico remoto de equipamentos",

          proj6_tag: "Geologia · Modelo estático",
          proj6_title: "Modelo estático da Areia O-12 – Reservatório OFIM CNX 09",
          proj6_li1: "Integração e correlação de perfis de 122 poços do reservatório e 82 poços próximos.",
          proj6_li2: "Interpretação estratigráfica e estrutural com apoio de sísmica 3D e mapas geológicos.",
          proj6_li3: "Caracterização petrofísica e estimativa de volumes e reservas de hidrocarbonetos.",
          proj6_img1_alt: "Mapas sedimentológicos, seções estratigráficas e estruturais e mapa estrutural da Areia O-12",
          proj6_img2_alt: "Mapas de isopropriedades do reservatório OFIM CNX 09",
          proj6_method_label: "Stack:",
          proj6_method: "Petrel · OFM · AutoCAD · MicroStation",
          proj6_result: "modelo integrado e estimativa de reservas",
        
          proj1_tag: "Analytics",
          proj1_title: "Analítica de Suporte Operacional",
          proj1_li1: "Painel de KPIs para INC/REQ: volume, status e SLA médio.",
          proj1_li2: "Análise de Pareto, tendências e gráficos de rosca por aplicação / CI / descrição.",
          proj1_li3: "Suporta drill-down: clique nos gráficos para abrir detalhes e acelerar decisões.",
          proj1_result: "visibilidade operacional e tomada de decisão",
          proj1_img1_alt: "Analítica de Suporte (Totalizadores)",
          proj1_img1_alt_img: "Analítica de Suporte (Totalizadores)",
          proj1_img2_alt: "KPIs e Análises (Pareto / Tendências / Roscas)",
          proj1_img2_alt_img: "KPIs e Análises (Pareto / Tendências / Roscas)",

          proj2_tag: "Automação",
          proj2_title: "Aplicação desktop de suporte",
          proj2_li1: "Automatiza tarefas repetitivas e consultas em múltiplas fontes.",
          proj2_li2: "Centraliza bancos e utilitários em uma única interface para a equipe de suporte.",
          proj2_li3: "Foco em estabilidade: menos passos manuais e menos erros operacionais.",
          proj2_result: "menos tarefas manuais",
          proj2_img1_alt: "Aplicação Interna de Suporte (Consultas, Comandos, CRUD, Scripts)",
          proj2_img1_alt_img: "Aplicação Interna de Suporte (Consultas, Comandos, CRUD, Scripts)",
          proj2_img2_alt: "Aplicação Interna de Suporte (Sobre)",
          proj2_img2_alt_img: "Aplicação Interna de Suporte (Sobre)",

          proj3_tag: "Monitoramento",
          proj3_title: "Dashboard de monitoramento operacional",
          proj3_li1: "Monitoramento de PCs de operações de poço (Drilling, Workover, Pulling).",
          proj3_li2: "Métricas e alertas para apps críticas (OpenWells, Autosync, YClick).",
          proj3_li3: "Detecção precoce para reduzir incidentes e indisponibilidade.",
          proj3_result: "detecção precoce",
          proj3_img1_alt: "Estado Operacional de Equipamentos e Aplicações",
          proj3_img1_alt_img: "Estado Operacional de Equipamentos e Aplicações",
          proj3_img2_alt: "Histórico do Equipamento",
          proj3_img2_alt_img: "Histórico do Equipamento",

          proj4_tag: "Perfuração",
          proj4_title: "VCDE – Macolla Cacique Chaima (Pad de 50 poços)",
          proj4_li1: "Visualização e definição do desenvolvimento do pad utilizando a metodologia FEL.",
          proj4_li2: "Engenharia de poço e planejamento operacional (programas, materiais e serviços).",
          proj4_li3: "Execução e monitoramento de KPIs, NPT e performance de perfuração.",
          proj4_result: "controle operacional, mitigação de riscos",
          proj4_img1_alt: "Visão geral do Pad (Fotografia aérea e design de software)",
          proj4_img1_alt_img: "Visão geral do Pad (Fotografia aérea e design de software)",
          proj4_img2_alt: "Trajetória do poço no Compass (plano direcional, análise anticolisão), curva de profundidade vs. tempo e esquema do poço",
          proj4_img2_alt_img: "Trajetória do poço no Compass (plano direcional, análise anticolisão), curva de profundidade vs. tempo e esquema do poço",

          label_tip: "Dica:",
          label_stack: "Stack:",
          label_resultado: "Resultado:",
          proj_cta_demo: "Pedir detalhes",
        
          sec_experiencia: "Experiência",
          sec_experiencia_desc:
            "Minha trajetória combina engenharia geológica e de perfuração, planejamento e acompanhamento de operações em campo com tecnologia e suporte a aplicações. Integro essas áreas para atender às necessidades de Oil & Gas com soluções técnicas e digitais.",
        
          xp_econat_logo_alt: "Logo ECONAT",
          xp_doctec_logo_alt: "Logo DOCTEC",
          xp_pdvsa_logo_alt: "Logo PDVSA",
        
          xp_remote: "Remoto",
          xp_on_site: "Presencial",
          xp_on_site_remote: "Presencial/Remoto",
          xp_loc_neuquen_ar: "Neuquén, Argentina",
          xp_loc_caba_ar: "CABA, Argentina",
          xp_loc_monagas_ve: "Monagas, Venezuela",
        
          xp1_title: "Administração e suporte de aplicações",
          xp1_dates: "Abril 2022 – Atual",
          xp1_li1: "Deploy e suporte de aplicações de operações de poços (on-prem e cloud).",
          xp1_li2: "BD Oracle/SQL Server: performance, acessos, scripts SQL (DML/DCL), SP e triggers.",
          xp1_li3: "Automação com Python (PySide6), batch e Selenium (fluxos em app interna).",
          xp1_li4: "Observabilidade e incidentes: Grafana + logs + ServiceNow ITCM (Kanban).",
          xp1_li5: "Suporte e treinamento a usuários (OpenWells, Autosync, Data Analyzer, Profile, RTIC).",
        
          xp2_title: "Sysadmin e implementação de aplicações",
          xp2_dates: "Agosto 2021 – Maio 2024",
          xp2_li1: "Linux (Ubuntu) e Windows Server (on-prem/cloud): serviços, firewall, rede e acesso remoto.",
          xp2_li2: "Web/IIS/Apache/Nginx e deploys com cPanel.",
          xp2_li3: "Tomcat + MySQL + SQL Server: implementação e manutenção (Test/Prod).",
          xp2_li4: "Monitoramento com Nagios XI e troubleshooting via logs.",
          xp2_li5: "Testes e APIs: TestLink + Postman/SoapUI; releases (Mantis/ClickUp).",
        
          xp3_title: "Engenheiro de Perfuração",
          xp3_dates: "Fevereiro 2013 – Julho 2017",
          xp3_li1: "Desenho e replanejamento de trajetórias direcionais (Compass / Landmark).",
          xp3_li2: "Simulações de torque/drag, hidráulica e cimentação para otimizar perfuração.",
          xp3_li3: "Elaboração de procedimentos operacionais de perfuração e workover.",
          xp3_li4: "Estimativa de tempo e custos (AFE) e controle de execução em campo.",
          xp3_li5: "Análise de KPIs e NPT para acompanhar performance operacional.",
        
          sec_habilidades: "Habilidades",
          sec_habilidades_desc: "Tecnologias, ferramentas e conhecimentos aplicados em ambientes produtivos e operacionais.",
          skills_it_title: "Tecnologias & IT",
          skills_geo_title: "Geociências e Engenharia",
          skills_methods_title: "Metodologias",
          skills_methods_agile: "Agile (Scrum, Kanban, SAFe)",
          skills_lang_title: "Idiomas",
          skills_lang_es: "Espanhol — Nativo",
          skills_lang_en: "Inglês — Pre-Intermediate (B1)",
        
          sec_certs: "Certificações",
          sec_certs_desc: "Formação voltada ao fortalecimento de competências técnicas e profissionais.",
          cert_tabs_aria: "Categorias de certificações",
          cert_tab_it: "Tecnologia & IT",
          cert_tab_geo: "Perfuração & Geociência",
          cert_more_29: "Ver mais 29",
          cert_more_11: "Ver mais 11",
          cert_less: "Show less",

          cert_tec33_title: "Data Analytics com Python",
          cert_tec33_alt: "Certificado de Data Analytics com Python",
          cert_tec32_title: "Introdução à Inteligência Artificial",
          cert_tec32_alt: "Curso de Introdução à Inteligência Artificial",
          cert_tec31_title: "Qt / PySide",
          cert_tec30_title: "Scrum / Agile",
          cert_tec29_title: "C# .NET",
          cert_tec28_title: "POO com IA",
          cert_tec27_title: "IA",
          cert_tec26_title: "Azure",
          cert_tec25_title: "Programação com SQL Server",
          cert_tec24_title: "JavaScript",
          cert_tec23_title: "Desenvolvimento Web",
          cert_tec22_title: "Linguagem R",
          cert_tec21_title: "Bancos de dados SQL",
          cert_tec20_title: "SQL Server 2019",
          cert_tec19_title: "Segurança em Linux",
          cert_tec18_title: "Scripting Linux",
          cert_tec17_title: "Segurança Web",
          cert_tec16_title: "Ethical Hacking",
          cert_tec15_title: "Redes Linux",
          cert_tec14_title: "Segurança em Redes",
          cert_tec13_title: "Informática Forense",
          cert_tec12_title: "Segurança em Windows",
          cert_tec11_title: "Mobile Hacking",
          cert_tec10_title: "HTTPS",
          cert_tec9_title: "Administrador Linux",
          cert_tec8_title: "Criptografia",
          cert_tec7_title: "Programação em Python",
          cert_tec6_title: "Operador Linux",
          cert_tec5_title: "Python",
          cert_tec4_title: "Redes",
          cert_tec3_title: "Linux",
          cert_tec2_title: "Segurança da Informação",
          cert_tec1_title: "Banco de dados",

          cert_ing15_title: "Geomecânica",
          cert_ing14_title: "StressCheck / CasingSeat",
          cert_ing13_title: "WellCat",
          cert_ing12_title: "OpenWells",
          cert_ing11_title: "WellPlan",
          cert_ing10_title: "Compass",
          cert_ing9_title: "DrillWorks",
          cert_ing8_title: "Excel",
          cert_ing7_title: "Perfuração Direcional",
          cert_ing6_title: "Cimentação",
          cert_ing5_title: "Fluidos de Perfuração",
          cert_ing4_title: "DIMS",
          cert_ing3_title: "Estratigrafia",
          cert_ing2_title: "EEII e Geologia Operacional",
          cert_ing1_title: "Geologia do subsolo",

          sec_edu: "Educação",
          sec_edu_desc: "Formação acadêmica e técnica que complementa minha experiência profissional.",
          edu_status_done: "Concluída",
          edu1_title: "Segurança da Informação",
          edu1_meta: "Educação IT - Argentina · 2020 – 2021 ·",
          edu2_title: "Engenheiro Geólogo",
          edu2_meta: "Universidad de Oriente - Venezuela · 2004 – 2011 ·",
          edu_tag_networks: "Redes",
          edu_tag_winlinux: "Windows/Linux",
          edu_tag_eh: "Hacking ético",
          edu_tag_forensics: "Forense",
          edu_tag_geology: "Geologia",
          edu_tag_engineering: "Engenharia",
          edu_tag_reservoirs: "Reservatórios",
          edu_tag_drilling: "Perfuração",
          edu_btn_view_cert: "Ver certificado",
          edu_btn_view_title: "Ver diploma",
          edu1_alt: "Certificado - Cibersegurança",
          edu2_alt: "Diploma - Engenheiro Geólogo",
        
          sec_contacto: "Contato",
          sec_contacto_desc:
            "Você pode me contatar para oportunidades, projetos ou colaborações. Estou aberto a conversar e gerar valor.",
          contact_send_email: "Enviar email",
          contact_label_email: "Email:",
          contact_label_whatsapp: "WhatsApp:",
          contact_label_linkedin: "LinkedIn:",
        
          footer_rights: "Todos os direitos reservados.",
          footer_back_top: "Voltar ao topo ↑",
        },
      };


      const setTextNodes = (dict) => {
        document.querySelectorAll('[data-i18n]').forEach((el) => {
          const key = el.getAttribute('data-i18n');
          if (key && dict[key] != null) el.textContent = dict[key];
        });
      };

      const setAttrNodes = (dict) => {
        document.querySelectorAll('[data-i18n-attr]').forEach((el) => {
          const spec = el.getAttribute('data-i18n-attr');
          if (!spec) return;

          spec.split(';').forEach((pair) => {
            const [attr, key] = pair.split(':').map((s) => (s || '').trim());
            if (!attr || !key) return;
            if (dict[key] != null) el.setAttribute(attr, dict[key]);
          });
        });
      };

      const setDataNodes = (dict) => {
        document.querySelectorAll('[data-i18n-data]').forEach((el) => {
          const spec = el.getAttribute('data-i18n-data');
          if (!spec) return;

          spec.split(';').forEach((pair) => {
            const [dataKey, key] = pair.split(':').map((s) => (s || '').trim());
            if (!dataKey || !key) return;
            if (dict[key] != null) el.dataset[dataKey] = dict[key];
          });
        });
      };

      const refreshKickerWords = () => {
        const el = document.querySelector('.kicker-dynamic .kicker-word');
        if (!el) return;

        let list = [];
        try {
          list = el.dataset.kickerList ? JSON.parse(el.dataset.kickerList) : [];
        } catch (_) {
          list = [];
        }

        window.__kickerWords = (Array.isArray(list) && list.length)
          ? list
          : [el.textContent.trim()];
      };

      const applyLang = (lang) => {
        const dict = i18n[lang] || i18n.es;
      
        root.lang = lang.startsWith('pt') ? 'pt-BR' : lang;
        localStorage.setItem('lang', lang);
      
        window.__i18nDict = dict;
      
        setTextNodes(dict);
        setAttrNodes(dict);
        setDataNodes(dict);
        refreshKickerWords();
        initKickerDynamic();
      
        // etiqueta ES/EN/PT del botón (desktop)
        const label = (lang === 'pt-BR') ? 'PT' : lang.toUpperCase();
        $$('.lang-btn').forEach((btn) => (btn.textContent = label));
      
        // ====== CV PDF según idioma ======
        const cv = document.getElementById('cvDownload');
        if (cv) {
          // lang puede ser: "es", "en", "pt-BR"
          const isSpanish = (lang === 'es');
          const file = isSpanish
            ? 'assets/pdf/CV_DOUGLAS-MENDOZA.pdf'
            : 'assets/pdf/CS_DOUGLAS-MENDOZA.pdf';
        
          cv.href = file;
          cv.setAttribute('download', file.split('/').pop());
        }
      };


      // idioma inicial
      const saved = localStorage.getItem('lang');
      const browser = (navigator.language || 'es').toLowerCase();
      const initial =
        saved || (browser.startsWith('pt') ? 'pt-BR' : browser.startsWith('en') ? 'en' : 'es');
      applyLang(initial);

      // ====== EVENTOS (corregidos) ======
      document.addEventListener('click', (e) => {
        // A) abrir/cerrar dropdown desktop
        const btn = e.target.closest('.lang-btn');
        if (btn) {
          e.preventDefault();
          e.stopPropagation(); // 👈 evita que el mismo click lo cierre por el "click afuera"
          const wrap = btn.closest('.lang');
          if (wrap) wrap.classList.toggle('is-open');
          return;
        }

        // B) seleccionar idioma (desktop o mobile)
        const item = e.target.closest('.lang-item[data-lang]');
        if (item) {
          e.preventDefault();
          applyLang(item.dataset.lang);

          // cierra dropdown desktop (si estaba abierto)
          $$('.lang').forEach((w) => w.classList.remove('is-open'));
          return;
        }

        // C) click afuera: cerrar dropdown desktop
        $$('.lang').forEach((w) => w.classList.remove('is-open'));
      });
    }

    /* ==========================================================
       Boot (arranque)
    ========================================================== */
    function boot() {
      initYear();

      const mobileNav = initMobileNav();
      const lightbox = initLightbox();
      const imageModal = initImageModal();

      initCertTabs();

      // ✅ orden correcto
      initLangSwitcher();
      initKickerDynamic();
      initH1Typing();

      initGlobalEscapeHandlers({ mobileNav, imageModal, lightbox });
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', boot);
    } else {
      boot();
    }
  })();
