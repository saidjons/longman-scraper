 const moreHomeMatchesh2h= function(){
    let homeh2hShowMoreBtn  = document.querySelector('.h2h__showMore.showMore');
    homeh2hShowMoreBtn.click()
 }

 const homeRecentMatches = ()=>{
     let matches = document.querySelectorAll('.h2h__section.section .h2h__row')
 }

 const recentMatchDetails = ()=>{
     let date = document.querySelector('.h2h__date').textContent
     let homeTeam = document.querySelector('.h2h__homeParticipant.h2h__participant ').textContent
     let awayTeam = document.querySelector('.h2h__awayParticipant.h2h__participant').textContent
     
     let homeTeamGoal = document.querySelector('.h2h__result').firstChild.textContent 
     let awayTeamGOal = document.querySelector('.h2h__result').lastChild.textContent 
     
 }


// this selects rows   : .smv__participantRow smv__homeParticipant  


 
// odds 
    
  

   
        class TabControler {

            
            constructor (){
                console.info(window.location.href);
            }

            gotoOdds(){
                this.tabUpper(2)
                this.tabtoDown(0)
            }

            gotoTable(){
                this.tabUpper(4)
            }
            gotoH2H(){
                this.tabUpper(3)
            }
            gotoMatchSummary(){
                this.tabUpper(0)
                this.tabtoDown(0)

            }
            gotoStatistics(){
                this.tabUpper(0)
                this.tabtoDown(1)

            }

            tabtoUpper(nth){
                /*
                    0.MATCH
                    1.ODDS
                    2.H2H
                    3.STANDINGS
                    4.NEWS
                */
                
                    let tabChidren = document.querySelector('.tabs.tabs__detail .tabs__group').children
                    let tab = tabChidren.item(nth)
                    tab.click()
            }

            tabtoDown(nth){
                /*
                    0. Match summary
                    1. STATISTICS
                    2. LINEUPS
                    3. COMMENTARY
                */
                    let tabChidren = document.querySelector('.tabs.tabs__detail--nav .tabs__group').children
                    let tab = tabChidren.item(nth)
                    tab.click()
            }
        }

        
        class DataCollector{
            constructor(){
                this.matchSummary = []
                this.statistics = []
                this.oddsOnexTwo = []
                this.oddsOverUnder = []
                this.standings = []
                this.matchSummary = []
            }
                getMatchSummary(){
                     this.matchSummary = []
                    let matchSummaryChildren = document.querySelector('.smv__verticalSections.section').children
                    for (const child in matchSummaryChildren) {
                        if (Object.hasOwnProperty.call(matchSummaryChildren, child)) {
                            let element = matchSummaryChildren[child];  
                
                            if (!element.querySelector('.smv__timeBox')) {
                               continue 
                            }
                
                            let incidentTime
                            if(element.querySelector('.smv__timeBox')){
                                incidentTime = element.querySelector('.smv__timeBox').textContent
                            }
                            let incidentClassname 
                            if (element.querySelector('.smv__incident .smv__incidentIcon svg')) {
                                incidentClassname = element.querySelector('.smv__incident .smv__incidentIcon svg').className.baseVal
                            }
                            let incidentPlayerName ;
                            if (element.querySelector('.smv__incident .smv__playerName')) {
                                 incidentPlayerName = element.querySelector('.smv__incident .smv__playerName').textContent
                            }
                 
                            this.matchSummary.push({
                                incidentTime,
                                incidentClassname,
                                incidentPlayerName
                            })
                        }
                    }
                }

                getStatistics(){
                        this.statistics = []
                        let statChildren = document.querySelector('.section').children;
                    
                        for (const child in statChildren) {
                            if (Object.hasOwnProperty.call(statChildren, child)) {
                                const element = statChildren[child];
                                let statName = element.querySelector('.stat__categoryName').textContent
                                let homeValue = element.querySelector('.stat__category .stat__homeValue').textContent
                                let awayValue = element.querySelector('.stat__category .stat__awayValue').textContent
                                this.statistics.push({
                                    statName,
                                    homeValue,
                                    awayValue
                                })
                            }
                        }
                        
                }

                getOddsOnexTwo(){
                         this.oddsOnexTwo = []
                
                        let oddsChildren = document.querySelector('.ui-table__body').children
                
                        
                        for (const child in oddsChildren) {
                            if (Object.hasOwnProperty.call(oddsChildren, child)) {
                                const element = oddsChildren[child];
                                try {
                                    
                                    let rowChildren = element.querySelector('.ui-table__row').children
                                } catch (error) {
                
                                }
                
                                let bookmakerName = element.querySelector('.ui-table__row .oddsCell__bookmakerPart a').getAttribute('title')
                                if(rowChildren){
                
                                    let homeValue = rowChildren.item(1).textContent
                                    let drawValue = rowChildren.item(2).textContent
                                    let awayValue = rowChildren.item(3).textContent
                                    this.oddsOnexTwo.push({
                                        bookmakerName,
                                        homeValue,  
                                        drawValue,
                                        awayValue
                                    })
                                }
                            }
                        }
                        console.info(this.oddsOnexTwo);
                }
                getOddsOverUnder(){
                        this.oddsOverUnder = []
            
                        let oddsChildren = document.querySelector('.ui-table__body').children
            
                        
                        for (const child in oddsChildren) {
                            if (Object.hasOwnProperty.call(oddsChildren, child)) {
                                const element = oddsChildren[child];
                                try {
                                    
                                    let rowChildren = element.querySelector('.ui-table__row').children
                                } catch (error) {
            
                                }
            
                                let bookmakerName =  element.querySelector('.ui-table__row .oddsCell__bookmakerPart a').getAttribute('title')
                                if(rowChildren){
            
                                    let oddsName = (element.querySelector('.ui-table__row span').textContent).toString()  
                                    let over = rowChildren.item(2).textContent  
                                    let under = rowChildren.item(3).textContent
                                    this.oddsOverUnder.push({
                                        bookmakerName,
                                        oddsName,
                                        over,  
                                        under
                                    })
                                }
                            }
                        }
                }

                getStandings(){
                    this.standings = []
                    let rowChildren = document.querySelector('.tableWrapper .ui-table__body').children
                    for (let child in rowChildren) {
                        if (Object.hasOwnProperty.call(rowChildren, child)) {
                            const element = rowChildren[child];
                            let teamName =  element.querySelector('a > img').getAttribute('title')
                                let standing = Number.parseInt(element.firstChild.textContent)
                                this.standings.push({
                                    teamName,
                                    standing,
                                })
                            
                        }
                    }
                }

                getMatchSummary(){
                        this.matchSummary = []
                        let matchSummaryChildren = document.querySelector('.smv__verticalSections.section').children
                        for (const child in matchSummaryChildren) {
                            if (Object.hasOwnProperty.call(matchSummaryChildren, child)) {
                                let element = matchSummaryChildren[child];  
                    
                                if (!element.querySelector('.smv__timeBox')) {
                                   continue 
                                }
                    
                                let incidentTime
                                if(element.querySelector('.smv__timeBox')){
                                    incidentTime = element.querySelector('.smv__timeBox').textContent
                                }
                                let incidentClassname 
                                if (element.querySelector('.smv__incident .smv__incidentIcon svg')) {
                                    incidentClassname = element.querySelector('.smv__incident .smv__incidentIcon svg').className.baseVal
                                }
                                let incidentPlayerName ;
                                if (element.querySelector('.smv__incident .smv__playerName')) {
                                     incidentPlayerName = element.querySelector('.smv__incident .smv__playerName').textContent
                                }
                     
                                this.matchSummary.push({
                                    incidentTime,
                                    incidentClassname,
                                    incidentPlayerName
                                })
                            }
                        }
                        console.info(this.matchSummary);
                }
        }   
   
  

        
// https://www.flashscore.com/match/YT6knng5/#/match-summary/match-statistics/0